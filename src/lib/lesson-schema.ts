import { z } from "zod";

const vocabularyEntrySchema = z.object({
  term: z.string().min(1, "Vocabulary term is required"),
  partOfSpeech: z.string().optional(),
  definition: z.string().min(1, "Definition is required"),
  example: z.string().optional(),
});

const contentBlockSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["text", "dialogue", "example", "tip", "exercise"]),
  title: z.string().optional(),
  body: z.string().min(1),
  language: z.string().optional(),
});

const chapterSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  objective: z.array(z.string()).min(1),
  summary: z.string().min(1),
  coreContent: z.array(contentBlockSchema).min(1),
  vocabulary: z.array(vocabularyEntrySchema).default([]),
  reflectionPrompts: z.array(z.string()).default([]),
});

const quizQuestionSchema = z.object({
  id: z.string().min(1),
  chapterId: z.string().optional(),
  prompt: z.string().min(1),
  type: z.enum(["multiple_choice", "free_response"]).default("multiple_choice"),
  options: z.array(z.string()).min(2).optional(),
  correctOptionIndex: z.number().int().min(0).optional(),
  acceptableAnswers: z.array(z.string()).optional(),
  explanation: z.string().optional(),
});

export const lessonPackageSchema = z.object({
  lesson: z.object({
    id: z.string().min(1),
    topic: z.string().min(1),
    language: z.string().min(1),
    level: z.enum(["beginner", "intermediate", "advanced"]).default("beginner"),
    overview: z.string().min(1),
    learningObjectives: z.array(z.string()).min(1),
    estimatedDurationMinutes: z.number().int().min(5).max(240),
    chapters: z.array(chapterSchema).min(1),
    practiceIdeas: z.array(z.string()).default([]),
  }),
  quiz: z.object({
    passingScore: z.number().int().min(0).max(100).default(80),
    questions: z
      .array(quizQuestionSchema.refine((value) => {
        if (value.type === "multiple_choice") {
          return (
            Array.isArray(value.options) &&
            typeof value.correctOptionIndex === "number" &&
            value.correctOptionIndex >= 0 &&
            value.correctOptionIndex < value.options.length
          );
        }

        return Array.isArray(value.acceptableAnswers) && value.acceptableAnswers.length > 0;
      }, "Question configuration is invalid"))
      .min(1),
  }),
  reflection: z
    .object({
      prompts: z.array(z.string()).min(1),
      suggestedNextSteps: z.array(z.string()).default([]),
    })
    .optional(),
});

export type LessonPackage = z.infer<typeof lessonPackageSchema>;
export type LessonMetadata = LessonPackage["lesson"];
export type LessonQuiz = LessonPackage["quiz"];
export type LessonQuizQuestion = LessonQuiz["questions"][number];
export type LessonChapter = LessonMetadata["chapters"][number];

export type LessonSummary = Pick<LessonMetadata, "id" | "topic" | "language" | "level" | "overview"> & {
  chapterCount: number;
  questionCount: number;
};

export const ANSWER_TYPE = {
  multipleChoice: "multiple_choice" as const,
  freeResponse: "free_response" as const,
};

export const createLessonSummary = (pkg: LessonPackage): LessonSummary => ({
  id: pkg.lesson.id,
  topic: pkg.lesson.topic,
  language: pkg.lesson.language,
  level: pkg.lesson.level,
  overview: pkg.lesson.overview,
  chapterCount: pkg.lesson.chapters.length,
  questionCount: pkg.quiz.questions.length,
});

export const lessonPackageJsonSchema: Record<string, unknown> = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://factory.ai/schemas/lesson-package.json",
  type: "object",
  required: ["lesson", "quiz"],
  properties: {
    lesson: {
      type: "object",
      required: [
        "id",
        "topic",
        "language",
        "level",
        "overview",
        "learningObjectives",
        "estimatedDurationMinutes",
        "chapters",
        "practiceIdeas",
      ],
      properties: {
        id: { type: "string", minLength: 1 },
        topic: { type: "string", minLength: 1 },
        language: { type: "string", minLength: 1 },
        level: { type: "string", enum: ["beginner", "intermediate", "advanced"] },
        overview: { type: "string", minLength: 1 },
        learningObjectives: {
          type: "array",
          minItems: 1,
          items: { type: "string" },
        },
        estimatedDurationMinutes: { type: "integer", minimum: 5, maximum: 240 },
        chapters: {
          type: "array",
          minItems: 1,
          items: {
            type: "object",
            required: ["id", "title", "objective", "summary", "coreContent", "vocabulary", "reflectionPrompts"],
            properties: {
              id: { type: "string", minLength: 1 },
              title: { type: "string", minLength: 1 },
              objective: {
                type: "array",
                minItems: 1,
                items: { type: "string" },
              },
              summary: { type: "string", minLength: 1 },
              coreContent: {
                type: "array",
                minItems: 1,
                items: {
                  type: "object",
                  required: ["id", "type", "body"],
                  properties: {
                    id: { type: "string", minLength: 1 },
                    type: {
                      type: "string",
                      enum: ["text", "dialogue", "example", "tip", "exercise"],
                    },
                    title: { type: "string" },
                    body: { type: "string", minLength: 1 },
                    language: { type: "string" },
                  },
                },
              },
              vocabulary: {
                type: "array",
                items: {
                  type: "object",
                  required: ["term", "definition"],
                  properties: {
                    term: { type: "string", minLength: 1 },
                    partOfSpeech: { type: "string" },
                    definition: { type: "string", minLength: 1 },
                    example: { type: "string" },
                  },
                },
              },
              reflectionPrompts: {
                type: "array",
                items: { type: "string" },
              },
            },
          },
        },
        practiceIdeas: {
          type: "array",
          items: { type: "string" },
        },
      },
    },
    quiz: {
      type: "object",
      required: ["passingScore", "questions"],
      properties: {
        passingScore: { type: "integer", minimum: 0, maximum: 100 },
        questions: {
          type: "array",
          minItems: 1,
          items: {
            type: "object",
            required: ["id", "prompt", "type"],
            properties: {
              id: { type: "string", minLength: 1 },
              chapterId: { type: "string" },
              prompt: { type: "string", minLength: 1 },
              type: { type: "string", enum: ["multiple_choice", "free_response"] },
              options: {
                type: "array",
                minItems: 2,
                items: { type: "string" },
              },
              correctOptionIndex: { type: "integer", minimum: 0 },
              acceptableAnswers: {
                type: "array",
                minItems: 1,
                items: { type: "string" },
              },
              explanation: { type: "string" },
            },
          },
        },
      },
    },
    reflection: {
      type: "object",
      required: ["prompts"],
      properties: {
        prompts: {
          type: "array",
          minItems: 1,
          items: { type: "string" },
        },
        suggestedNextSteps: {
          type: "array",
          items: { type: "string" },
        },
      },
    },
  },
  additionalProperties: false,
};

export const LESSON_JSON_FILE_EXTENSION = ".lesson.json";