import { NextResponse } from "next/server";
import { lessonPackageJsonSchema } from "@/lib/lesson-schema";
import { ensureSchemaFile } from "@/lib/lesson-service";

export const GET = async () => {
  await ensureSchemaFile();
  return NextResponse.json(lessonPackageJsonSchema);
};