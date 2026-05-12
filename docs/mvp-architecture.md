# AI Storyboard MVP

## Goal

Build a local web MVP that turns a loose script plus character and scene references into a controlled storyboard workflow:

1. Create a project.
2. Generate an editable storyboard plan.
3. Generate each shot image independently.
4. Compose a final storyboard board with deterministic HTML/CSS layout.

The key product decision is to avoid asking an image model to generate the full board with all Chinese copy. The image model should create shot visuals. The app should own text, timing, grid layout, numbering, and export.

## Current Stack

- Next.js App Router and Route Handlers for local full-stack development.
- TypeScript for shared schema and API contracts.
- DeepSeek V4-compatible OpenAI-format API for storyboard planning.
- OpenAI Images API for per-shot image generation.
- Local filesystem storage under `.local-data/projects`.

## Environment

Copy `.env.example` to `.env` when API calls are needed.

```bash
DEEPSEEK_API_KEY=
DEEPSEEK_MODEL=deepseek-v4-flash
OPENAI_API_KEY=
OPENAI_IMAGE_MODEL=gpt-image-1.5
```

Without keys, the app still runs with local fallback plans and SVG placeholder shot images.

## Storyboard Plan Contract

The shared contract lives in `src/lib/storyboard/schema.ts`.

Important invariants:

- `estimatedDurationSeconds` must equal the sum of all shot durations.
- Each shot duration must be 1-3 seconds.
- `recommendedShotCount` must equal `shots.length`.
- Each shot has a dedicated `imagePrompt`, so image generation is reproducible and can be regenerated per shot.

## API Surface

- `POST /api/projects`: creates a local project and stores uploaded assets.
- `POST /api/projects/:projectId/plan`: calls DeepSeek or fallback planner to create `plan.json`.
- `POST /api/projects/:projectId/shots/:shotId/generate`: calls OpenAI Images or fallback SVG placeholder.
- `GET /api/projects/:projectId/shots/:shotId/image`: serves the generated local shot image for browser preview.
- `POST /api/projects/:projectId/export`: currently stubbed. Next step is HTML/CSS storyboard rendering plus PNG capture.

## Next Implementation Steps

1. Add a plan editor so users can revise shot actions, dialogue, and duration before generating images.
2. Add storyboard board template and export it to PNG using Playwright.
3. Pass uploaded reference images into the image generation request instead of only storing them.
4. Add a real plan editor so users can revise shot actions, dialogue, and duration before generating images.
5. Version generated shots so users can compare alternatives and roll back.
