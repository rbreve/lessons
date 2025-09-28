import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { lessonPackageSchema } from "@/lib/lesson-schema";
import { ensureLessonsDirectory } from "@/lib/lesson-service";

const LESSONS_DIR = path.join(process.cwd(), "data", "lessons");

export const POST = async (request: NextRequest) => {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing lesson id" }, { status: 400 });
  }

  try {
    const payload = await request.json();
    const result = lessonPackageSchema.parse(payload);
    await ensureLessonsDirectory();
    const filePath = path.join(LESSONS_DIR, `${result.lesson.id}.lesson.json`);
    await fs.writeFile(filePath, JSON.stringify(result, null, 2), "utf-8");

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Invalid lesson payload",
      },
      { status: 400 },
    );
  }
};