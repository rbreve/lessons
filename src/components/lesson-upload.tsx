"use client";

import { useState } from "react";
import { lessonPackageSchema } from "@/lib/lesson-schema";

type LessonUploadProps = {
  onSuccess: () => void;
};

const LessonUpload = ({ onSuccess }: LessonUploadProps) => {
  const [status, setStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    try {
      setStatus("uploading");
      const text = await file.text();
      const parsed = JSON.parse(text);
      const validated = lessonPackageSchema.parse(parsed);
      const response = await fetch(`/api/lessons/upload?id=${encodeURIComponent(validated.lesson.id)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });

      if (!response.ok) {
        throw new Error(`Upload failed (${response.status})`);
      }

      setStatus("success");
      setMessage(`Uploaded lesson "${validated.lesson.topic}".`);
      onSuccess();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Invalid lesson JSON");
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h2 className="text-xl font-semibold text-white">Upload lesson package</h2>
        <p className="text-sm text-slate-300">
          Drop a `.lesson.json` file or select from your device. Files must match the required schema.
        </p>
      </header>

      <label
        htmlFor="lesson-file"
        className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-900/30 p-10 text-center transition hover:border-brand-400/60 hover:bg-slate-900/50"
      >
        <span className="text-lg font-semibold text-white">Choose lesson JSON</span>
        <span className="text-sm text-slate-400">Supports drag and drop</span>
        <input
          id="lesson-file"
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(event) => {
            const [file] = event.target.files ?? [];
            if (file) void handleFile(file);
          }}
        />
      </label>

      {status !== "idle" && message && (
        <div
          className={`rounded-xl border p-4 text-sm ${
            status === "success"
              ? "border-green-500/60 bg-green-500/10 text-green-200"
              : status === "error"
                ? "border-red-500/60 bg-red-500/10 text-red-200"
                : "border-slate-700 bg-slate-900/40 text-slate-300"
          }`}
        >
          {status === "uploading" ? "Uploading…" : message}
        </div>
      )}
    </div>
  );
};

export default LessonUpload;