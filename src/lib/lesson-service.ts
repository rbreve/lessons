import { constants as fsConstants, promises as fs } from "fs";
import path from "path";
import { LessonPackage, createLessonSummary, lessonPackageSchema, lessonPackageJsonSchema } from "./lesson-schema";

const LESSONS_DIR = path.join(process.cwd(), "data", "lessons");

export const ensureLessonsDirectory = async () => {
  await fs.mkdir(LESSONS_DIR, { recursive: true });
};

const listLessonFiles = async () => {
  try {
    await fs.access(LESSONS_DIR, fsConstants.R_OK);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }

    throw error;
  }

  const entries = await fs.readdir(LESSONS_DIR);
  return entries.filter((file) => file.endsWith(".lesson.json"));
};

const schemaFilePath = path.join(LESSONS_DIR, "schema.lesson.json");

export const ensureSchemaFile = async () => {
  await ensureLessonsDirectory();
  try {
    await fs.access(schemaFilePath, fsConstants.R_OK);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      await fs.writeFile(schemaFilePath, JSON.stringify(lessonPackageJsonSchema, null, 2));
      return;
    }

    throw error;
  }
};

export const lessonLoader = {
  async listIds(): Promise<string[]> {
    const files = await listLessonFiles();

    return files.map((file) => file.replace(/\.lesson\.json$/, ""));
  },

  async read(id: string): Promise<LessonPackage> {
    await ensureLessonsDirectory();
    const filePath = path.join(LESSONS_DIR, `${id}.lesson.json`);
    const fileContent = await fs.readFile(filePath, "utf-8");
    const json = JSON.parse(fileContent);

    return lessonPackageSchema.parse(json);
  },

  async listSummaries(): Promise<ReturnType<typeof createLessonSummary>[]> {
    const ids = await this.listIds();

    if (ids.length === 0) {
      return [];
    }

    const lessons = await Promise.all(
      ids.map(async (id) => {
        const lesson = await this.read(id);
        return createLessonSummary(lesson);
      }),
    );

    return lessons.sort((a, b) => a.topic.localeCompare(b.topic));
  },
};