# AI Storyboard MVP

## Goal

Build a local web MVP that turns project-level video ideas into reusable segment-level storyboard assets:

1. Create a project with only a project name.
2. Add multiple video story segments under that project.
3. For each segment, save the story outline, script, character notes, and scene/reference notes.
4. Generate a storyboard table and a complete prompt that can be pasted into ChatGPT to create the final storyboard image.
5. Reopen a project or segment later and view the saved storyboard table and prompt.

The current product decision is to avoid direct OpenAI image API dependency. The MVP produces a high-quality image prompt that the user can paste into ChatGPT, where they can manually upload character and scene reference images.

## Current Stack

- Next.js App Router and Route Handlers for local full-stack development.
- TypeScript for shared schema and API contracts.
- DeepSeek V4-compatible OpenAI-format API for storyboard planning.
- ChatGPT-ready prompt generation for the final storyboard image.
- OpenAI Images API remains available as a later optional per-shot generation path.
- Local filesystem storage under `.local-data/projects`.

## Data Model

Local storage is file-based.

```text
.local-data/projects/{projectId}/project.json
.local-data/projects/{projectId}/segments/{segmentId}/segment.json
.local-data/projects/{projectId}/segments/{segmentId}/plan.json
.local-data/projects/{projectId}/segments/{segmentId}/prompt.txt
```

Project records contain only project-level metadata such as name and creation time.

Segment records contain the actual creative inputs:

- Story outline
- Script
- Character notes
- Scene/reference notes

Generated outputs are saved per segment:

- `plan.json`: structured storyboard plan and shot table source
- `prompt.txt`: copyable ChatGPT storyboard image prompt

## Environment

Copy `.env.example` to `.env` when API calls are needed.

```bash
DEEPSEEK_API_KEY=
DEEPSEEK_MODEL=deepseek-v4-flash
```

Without keys, the app still runs with local fallback plans and prompt generation.

## Storyboard Plan Contract

The shared contract lives in `src/lib/storyboard/schema.ts`.

Important invariants:

- `estimatedDurationSeconds` must equal the sum of all shot durations.
- Each shot duration must be 1-3 seconds.
- `recommendedShotCount` must equal `shots.length`.
- Each shot has enough visual metadata to generate a complete ChatGPT storyboard prompt.

## API Surface

- `POST /api/projects`: creates a local project and stores uploaded assets.
- `GET /api/projects/:projectId/segments`: lists all story segments under a project.
- `POST /api/projects/:projectId/segments`: creates a story segment.
- `GET /api/projects/:projectId/segments/:segmentId`: reads segment inputs, saved storyboard table, and saved prompt.
- `PATCH /api/projects/:projectId/segments/:segmentId`: updates segment inputs.
- `POST /api/projects/:projectId/segments/:segmentId/plan`: calls DeepSeek or fallback planner, saves `plan.json` and `prompt.txt`.
- `POST /api/projects/:projectId/plan`: legacy project-level planner route.
- `POST /api/projects/:projectId/shots/:shotId/generate`: legacy optional path for future OpenAI Images generation.
- `GET /api/projects/:projectId/shots/:shotId/image`: legacy optional path for generated local shot previews.
- `POST /api/projects/:projectId/export`: currently stubbed. Future path if deterministic HTML/CSS export becomes useful.

## Next Implementation Steps

1. Add image upload and asset management inside each segment.
2. Add prompt variants for different outputs: full storyboard, character sheet, scene board, per-shot prompt pack.
3. Add editable storyboard table rows before final prompt generation.
4. Track prompt versions so users can compare revisions.
5. Later, reintroduce direct image API generation only when payment/API access is ready.
