import { NextResponse } from "next/server";
import { lessonLoader } from "@/lib/lesson-service";

export const GET = async () => {
  try {
    const summaries = await lessonLoader.listSummaries();
    return NextResponse.json(summaries);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to list lessons",
      },
      { status: 500 },
    );
  }
};