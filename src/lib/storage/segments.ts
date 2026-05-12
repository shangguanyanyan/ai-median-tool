import { randomUUID } from "crypto";
import { mkdir, readdir, readFile, writeFile } from "fs/promises";
import path from "path";
import type { StoryboardPlan } from "@/lib/storyboard/schema";

const STORAGE_ROOT = path.join(process.cwd(), ".local-data", "projects");

export type SegmentRecord = {
  id: string;
  projectId: string;
  title: string;
  storyOutline: string;
  script: string;
  characterNotes: string;
  sceneNotes: string;
  createdAt: string;
  updatedAt: string;
};

export type SegmentSummary = SegmentRecord & {
  hasPlan: boolean;
  estimatedDurationSeconds?: number;
  recommendedShotCount?: number;
};

export async function createSegment(projectId: string, formData: FormData): Promise<SegmentRecord> {
  const id = randomUUID();
  const now = new Date().toISOString();
  const segment: SegmentRecord = {
    id,
    projectId,
    title: String(formData.get("title") || "").trim(),
    storyOutline: "",
    script: "",
    characterNotes: "",
    sceneNotes: "",
    createdAt: now,
    updatedAt: now
  };

  await mkdir(getSegmentDir(projectId, id), { recursive: true });
  await writeSegment(projectId, id, segment);
  return segment;
}

export async function listSegments(projectId: string): Promise<SegmentSummary[]> {
  const segmentsDir = getSegmentsDir(projectId);
  await mkdir(segmentsDir, { recursive: true });
  const entries = await readdir(segmentsDir, { withFileTypes: true });
  const segments = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map(async (entry) => {
        const segment = await readSegment(projectId, entry.name);
        const plan = await readOptionalSegmentPlan(projectId, entry.name);

        return {
          ...segment,
          hasPlan: Boolean(plan),
          estimatedDurationSeconds: plan?.estimatedDurationSeconds,
          recommendedShotCount: plan?.recommendedShotCount
        };
      })
  );

  return segments.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export async function readSegment(projectId: string, segmentId: string): Promise<SegmentRecord> {
  const raw = JSON.parse(await readFile(path.join(getSegmentDir(projectId, segmentId), "segment.json"), "utf8")) as Partial<SegmentRecord>;

  return {
    id: raw.id || segmentId,
    projectId: raw.projectId || projectId,
    title: raw.title || "未命名情节",
    storyOutline: raw.storyOutline || "",
    script: raw.script || "",
    characterNotes: raw.characterNotes || "",
    sceneNotes: raw.sceneNotes || "",
    createdAt: raw.createdAt || new Date(0).toISOString(),
    updatedAt: raw.updatedAt || raw.createdAt || new Date(0).toISOString()
  };
}

export async function updateSegment(projectId: string, segmentId: string, formData: FormData): Promise<SegmentRecord> {
  const current = await readSegment(projectId, segmentId);
  const updated: SegmentRecord = {
    ...current,
    title: String(formData.get("title") || current.title).trim(),
    storyOutline: String(formData.get("storyOutline") || "").trim(),
    script: String(formData.get("script") || "").trim(),
    characterNotes: String(formData.get("characterNotes") || "").trim(),
    sceneNotes: String(formData.get("sceneNotes") || "").trim(),
    updatedAt: new Date().toISOString()
  };

  await writeSegment(projectId, segmentId, updated);
  return updated;
}

export async function writeSegmentPlan(projectId: string, segmentId: string, plan: StoryboardPlan, prompt: string) {
  const segmentDir = getSegmentDir(projectId, segmentId);
  await mkdir(segmentDir, { recursive: true });
  await writeFile(path.join(segmentDir, "plan.json"), JSON.stringify(plan, null, 2));
  await writeFile(path.join(segmentDir, "prompt.txt"), prompt);
}

export async function readOptionalSegmentPlan(projectId: string, segmentId: string): Promise<StoryboardPlan | null> {
  try {
    return JSON.parse(await readFile(path.join(getSegmentDir(projectId, segmentId), "plan.json"), "utf8"));
  } catch {
    return null;
  }
}

export async function readOptionalSegmentPrompt(projectId: string, segmentId: string): Promise<string> {
  try {
    return await readFile(path.join(getSegmentDir(projectId, segmentId), "prompt.txt"), "utf8");
  } catch {
    return "";
  }
}

async function writeSegment(projectId: string, segmentId: string, segment: SegmentRecord) {
  await writeFile(path.join(getSegmentDir(projectId, segmentId), "segment.json"), JSON.stringify(segment, null, 2));
}

function getSegmentsDir(projectId: string) {
  return path.join(STORAGE_ROOT, projectId, "segments");
}

function getSegmentDir(projectId: string, segmentId: string) {
  return path.join(getSegmentsDir(projectId), segmentId);
}
