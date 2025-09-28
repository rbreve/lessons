<div align="center">

# Polyglot Path

AI-powered lesson builder for language learners. Upload structured lesson JSON files, generate new lessons through an LLM prompt, and test comprehension with dynamic quizzes.

</div>

## Features

- **Lesson management** – Upload `.lesson.json` files that follow a strict schema (validated with Zod on the server).
- **Interactive viewer** – Navigate chapters, vocabulary, and practice ideas with a tailored UI.
- **Quiz engine** – Auto-graded multiple choice and free-response questions tied to lessons.
- **LLM Lesson generation** – Provide a topic and constraints; the tool requests an OpenAI model to generate schema-compliant JSON.
- **Schema reference** – View the current JSON schema from the UI or via `/api/lessons/schema`.
- **Server actions & APIs** – REST-style routes for listing, reading, uploading, generating, and fetching the schema.

## Getting started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` to explore the dashboard.

### Environment setup

Create a `.env.local` and provide:

```
OPENAI_API_KEY=sk-...
```

> `LessonGeneratorService` pulls the key from `process.env.OPENAI_API_KEY` (or `NEXT_PUBLIC_OPENAI_API_KEY` on the client form).

### Lesson JSON schema

The required schema lives in `src/lib/lesson-schema.ts` and is exposed via `lessonPackageJsonSchema`. Files should end with `.lesson.json`. The tool stores uploaded/generated lessons under `data/lessons/`.

Top-level structure:

- `lesson` – metadata, chapters, vocabulary, practice ideas
- `quiz` – graded questions linked to chapters
- `reflection` – optional prompts and next steps

Use the **Show schema** button in the sidebar to view the full schema at runtime.

### Core commands

| Task              | Command          |
| ----------------- | ---------------- |
| Development       | `npm run dev`
| Type check        | `npx tsc --noEmit`
| Lint              | `npm run lint`
| Unit tests        | `npm run test`
| Production build  | `npm run build`

### Directory overview

- `src/app/` – Next.js app router pages and API routes
- `src/components/` – Client-side UI components
- `src/lib/lesson-schema.ts` – Zod schema + JSON schema + helpers
- `src/server/lesson-generator.ts` – OpenAI integration for lesson creation
- `data/lessons/` – persisted lesson JSON files (git-ignored)

## Sample lesson format

```json
{
  "lesson": {
    "id": "spanish-restaurant-basics",
    "topic": "Ordering at a restaurant",
    "language": "Spanish",
    "level": "beginner",
    "overview": "Learn key phrases for dining out in Spanish.",
    "learningObjectives": ["Greet staff", "Order food", "Handle the bill"],
    "estimatedDurationMinutes": 35,
    "chapters": [
      {
        "id": "greetings",
        "title": "Greetings and seating",
        "objective": ["Initiate conversation politely"],
        "summary": "Introduce yourself and ask for a table.",
        "coreContent": [
          {
            "id": "dialogue-1",
            "type": "dialogue",
            "body": "Camarero: Buenas tardes..."
          }
        ],
        "vocabulary": [
          {
            "term": "mesa",
            "definition": "table"
          }
        ],
        "reflectionPrompts": ["How do you greet politely in your language?"]
      }
    ],
    "practiceIdeas": ["Practice ordering with a partner"]
  },
  "quiz": {
    "passingScore": 80,
    "questions": [
      {
        "id": "q1",
        "prompt": "How do you ask for the bill?",
        "type": "multiple_choice",
        "options": ["La cuenta, por favor", "Dónde está el baño"],
        "correctOptionIndex": 0,
        "explanation": "'La cuenta, por favor' literally means 'The bill, please'."
      }
    ]
  },
  "reflection": {
    "prompts": ["Where else could you practice these phrases?"],
    "suggestedNextSteps": ["Record yourself ordering"]
  }
}
```

---

Built with ❤️ by Droid.
# lessons
