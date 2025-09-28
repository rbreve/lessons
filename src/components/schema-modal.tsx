"use client";

import { useEffect, useState } from "react";

const SchemaModal = () => {
  const [open, setOpen] = useState(false);
  const [schema, setSchema] = useState<string>("");

  useEffect(() => {
    if (!open || schema) return;

    const loadSchema = async () => {
      const response = await fetch("/api/lessons/schema", { cache: "no-store" });
      const json = await response.json();
      setSchema(JSON.stringify(json, null, 2));
    };

    void loadSchema();
  }, [open, schema]);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-300 transition hover:bg-slate-800"
      >
        {open ? "Hide schema" : "Show schema"}
      </button>
      {open && (
        <div className="mt-4 max-h-[420px] overflow-y-auto rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm">
          <pre className="whitespace-pre-wrap text-slate-200">{schema || "Loading schema…"}</pre>
        </div>
      )}
    </div>
  );
};

export default SchemaModal;