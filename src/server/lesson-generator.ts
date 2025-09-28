import { z } from "zod";
import OpenAI from "openai";
import { LessonPackage, lessonPackageJsonSchema, lessonPackageSchema } from "@/lib/lesson-schema";

const LessonGenerationInput = z.object({
  topic: z.string().min(3),
  language: z.string().default("English"),
  level: z.enum(["beginner", "intermediate", "advanced"]).default("beginner"),
  focus: z.string().optional(),
  chapterCount: z.number().int().min(1).max(6).default(3),
});

export type LessonGenerationInput = z.infer<typeof LessonGenerationInput>;

const createJsonSchemaPrompt = (schema: object) => `You are a helpful assistant that produces JSON lessons for language learners.

Respond ONLY with JSON that matches the schema below. The response must be parseable JSON (no markdown code blocks or additional commentary) and every required field must be present. Ensure chapter IDs, vocabulary terms, and quiz question IDs are URL-safe strings. Quiz questions must align with the content of the chapters provided.

JSON Schema:
${JSON.stringify(schema, null, 2)}
`;

export class LessonGeneratorService {
  private client: OpenAI;

  constructor(apiKey: string | undefined) {
    if (!apiKey) {
      throw new Error("Missing OPENAI_API_KEY");
    }

    this.client = new OpenAI({ apiKey });
  }

  async generateLesson(input: LessonGenerationInput): Promise<LessonPackage> {
    const payload = LessonGenerationInput.parse(input);

    const response = await this.client.responses.create({
      model: "gpt-4.1-mini",
      temperature: 0.6,
      max_output_tokens: 2000,
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text: createJsonSchemaPrompt(lessonPackageJsonSchema),
            },
          ],
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `Create a lesson package with ${payload.chapterCount} chapters about "${payload.topic}" for ${payload.level} learners of ${payload.language}.` +
                (payload.focus ? ` Focus especially on ${payload.focus}.` : ""),
            },
          ],
        },
      ],
    });

    const jsonString = response.output_text;
    if (!jsonString) {
      throw new Error("LLM returned empty response");
    }

    const parsed = JSON.parse(jsonString);
    return lessonPackageSchema.parse(parsed);
  }
}