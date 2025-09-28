import { promises as fs } from "fs";
import path from "path";
import { LessonPackage, lessonPackageSchema } from "./lesson-schema";
import { ensureLessonsDirectory } from "./lesson-service";

const sampleLesson: LessonPackage = {
  lesson: {
    id: "sample-introductions",
    topic: "Introducing yourself in Japanese",
    language: "Japanese",
    level: "beginner",
    overview: "Learn greetings and self-introductions in Japanese with practical examples.",
    learningObjectives: [
      "Use greetings appropriate for different times of day",
      "Introduce yourself using name and origin",
      "Feel confident exchanging contact information",
    ],
    estimatedDurationMinutes: 30,
    chapters: [
      {
        id: "greetings",
        title: "Greetings and etiquette",
        objective: ["Greet others politely in various contexts"],
        summary: "Understand morning, afternoon, and evening greetings.",
        coreContent: [
          {
            id: "text-greetings",
            type: "text",
            body: "Use おはようございます in the morning, こんにちは during the day, and こんばんは in the evening.",
          },
          {
            id: "dialogue-greetings",
            type: "dialogue",
            title: "Meeting a colleague",
            body: "A: おはようございます。\nB: おはようございます。今日はよろしくお願いします。",
          },
        ],
        vocabulary: [
          { term: "おはようございます", definition: "Good morning" },
          { term: "こんにちは", definition: "Hello / Good afternoon" },
          { term: "こんばんは", definition: "Good evening" },
        ],
        reflectionPrompts: ["What greeting would you use when meeting someone after sunset?"],
      },
      {
        id: "introductions",
        title: "Self-introductions",
        objective: ["Introduce yourself with confidence"],
        summary: "Structure a basic self-introduction and practice key phrases.",
        coreContent: [
          {
            id: "example-intro",
            type: "example",
            title: "Template",
            body: "はじめまして。佐藤です。東京から来ました。よろしくお願いします。",
          },
          {
            id: "pronunciation-tip",
            type: "tip",
            body: "Pause briefly before よろしくお願いします to sound natural.",
          },
        ],
        vocabulary: [
          { term: "はじめまして", definition: "Nice to meet you" },
          { term: "よろしくお願いします", definition: "Please take care of me / Let's work well together" },
        ],
        reflectionPrompts: ["Record yourself delivering the template introduction."],
      },
    ],
    practiceIdeas: [
      "Create a short introduction script and practice daily",
      "Role-play greeting scenarios with a partner",
    ],
  },
  quiz: {
    passingScore: 80,
    questions: [
      {
        id: "q-greeting",
        chapterId: "greetings",
        prompt: "Which phrase is appropriate for greeting someone in the evening?",
        type: "multiple_choice",
        options: ["おはようございます", "こんにちは", "こんばんは", "おやすみなさい"],
        correctOptionIndex: 2,
        explanation: "こんばんは is used after sunset.",
      },
      {
        id: "q-intro",
        chapterId: "introductions",
        prompt: "Write a self-introduction in Japanese including your name and origin.",
        type: "free_response",
        acceptableAnswers: [
          "はじめまして。<name>です。<country>から来ました。よろしくお願いします。",
        ],
        explanation: "Use はじめまして followed by your name, origin, and finish with よろしくお願いします。",
      },
    ],
  },
  reflection: {
    prompts: ["How do Japanese greetings differ from your native language?"],
    suggestedNextSteps: [
      "Learn how to exchange business cards (名刺交換)",
      "Practice introducing a friend in Japanese",
    ],
  },
};

export const writeSampleLesson = async () => {
  const validated = lessonPackageSchema.parse(sampleLesson);
  await ensureLessonsDirectory();
  const filePath = path.join(process.cwd(), "data", "lessons", `${validated.lesson.id}.lesson.json`);
  await fs.writeFile(filePath, JSON.stringify(validated, null, 2), "utf-8");
};