import { NextRequest, NextResponse } from "next/server";
import { lessonLoader } from "@/lib/lesson-service";

export const GET = async (request: NextRequest) => {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  try {
    const lesson = await lessonLoader.read(id);
    return NextResponse.json(lesson);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to read lesson",
      },
      { status: 404 },
    );
  }
};