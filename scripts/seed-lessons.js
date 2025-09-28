import path from "path";
import { pathToFileURL } from "url";

const loadSeeder = async () => {
  const modulePath = pathToFileURL(path.join(process.cwd(), "src", "lib", "seed-lessons.ts"));
  const mod = await import(modulePath.href);
  if (!mod.writeSampleLesson) {
    throw new Error("writeSampleLesson export not found");
  }
  return mod.writeSampleLesson;
};

const run = async () => {
  try {
    const seed = await loadSeeder();
    await seed();
    console.log("Sample lesson seeded.");
  } catch (error) {
    console.error("Failed to seed lessons", error);
    process.exitCode = 1;
  }
};

void run();