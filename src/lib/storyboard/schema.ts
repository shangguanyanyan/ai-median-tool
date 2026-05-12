import { z } from "zod";

export const ShotSchema = z.object({
  id: z.number().int().positive(),
  durationSeconds: z.number().int().min(1).max(3),
  purpose: z.string().min(1),
  visual: z.string().min(1),
  action: z.string().min(1),
  dialogue: z.string().default(""),
  shotSize: z.string().min(1),
  camera: z.string().min(1),
  imagePrompt: z.string().min(1),
  imagePath: z.string().optional()
});

export const CharacterSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  role: z.string().default(""),
  appearance: z.string().default(""),
  emotionArc: z.string().default(""),
  referenceAssetIds: z.array(z.string()).default([])
});

export const SceneSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  lighting: z.string().default(""),
  props: z.array(z.string()).default([]),
  referenceAssetIds: z.array(z.string()).default([])
});

export const StoryboardPlanSchema = z.object({
  version: z.literal("1.0"),
  title: z.string().min(1),
  sourceScript: z.string().min(1),
  estimatedDurationSeconds: z.number().int().positive(),
  recommendedShotCount: z.number().int().min(1).max(24),
  planReason: z.string().min(1),
  characters: z.array(CharacterSchema),
  scenes: z.array(SceneSchema),
  beats: z.array(z.string().min(1)),
  shots: z.array(ShotSchema).min(1),
  moodKeywords: z.array(z.string()).default([]),
  soundNotes: z.array(z.string()).default([]),
  continuityNotes: z.array(z.string()).default([])
});

export type StoryboardPlan = z.infer<typeof StoryboardPlanSchema>;
export type StoryboardShot = z.infer<typeof ShotSchema>;

export function validateStoryboardPlan(plan: unknown): StoryboardPlan {
  const parsed = StoryboardPlanSchema.parse(plan);
  const total = parsed.shots.reduce((sum, shot) => sum + shot.durationSeconds, 0);

  if (total !== parsed.estimatedDurationSeconds) {
    throw new Error(
      `Shot duration total ${total}s does not match estimated duration ${parsed.estimatedDurationSeconds}s.`
    );
  }

  if (parsed.shots.length !== parsed.recommendedShotCount) {
    throw new Error(
      `Shot count ${parsed.shots.length} does not match recommended count ${parsed.recommendedShotCount}.`
    );
  }

  return parsed;
}
