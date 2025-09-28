import { NextRequest, NextResponse } from "next/server";
import { LessonGeneratorService } from "@/server/lesson-generator";
import { ensureLessonsDirectory } from "@/lib/lesson-service";
import path from "path";
import { promises as fs } from "fs";

export const POST = async (request: NextRequest) => {
  try {
    const payload = await request.json();
    const service = new LessonGeneratorService(process.env.OPENAI_API_KEY);
    const lesson = await service.generateLesson(payload);
    await ensureLessonsDirectory();
    const filePath = path.join(process.cwd(), "data", "lessons", `${lesson.lesson.id}.lesson.json`);
    await fs.writeFile(filePath, JSON.stringify(lesson, null, 2), "utf-8");
    return NextResponse.json(lesson);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Lesson generation failed",
      },
      { status: 400 },
    );
  }
};