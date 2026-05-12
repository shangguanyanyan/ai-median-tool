import { randomUUID } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import type { StoryboardPlan } from "@/lib/storyboard/schema";

const STORAGE_ROOT = path.join(process.cwd(), ".local-data", "projects");

export type ProjectRecord = {
  id: string;
  script: string;
  characterNotes: string;
  sceneNotes: string;
  createdAt: string;
  assets: ProjectAsset[];
};

export type ProjectAsset = {
  id: string;
  kind: "character" | "scene";
  fileName: string;
  path: string;
  mimeType: string;
};

export async function createProject(formData: FormData): Promise<ProjectRecord> {
  const id = randomUUID();
  const projectDir = getProjectDir(id);
  const assetsDir = path.join(projectDir, "assets");
  await mkdir(assetsDir, { recursive: true });

  const project: ProjectRecord = {
    id,
    script: String(formData.get("script") || "").trim(),
    characterNotes: String(formData.get("characterNotes") || "").trim(),
    sceneNotes: String(formData.get("sceneNotes") || "").trim(),
    createdAt: new Date().toISOString(),
    assets: []
  };

  for (const file of formData.getAll("characterImages")) {
    if (file instanceof File && file.size > 0) {
      project.assets.push(await saveFileAsset(id, file, "character"));
    }
  }

  for (const file of formData.getAll("sceneImages")) {
    if (file instanceof File && file.size > 0) {
      project.assets.push(await saveFileAsset(id, file, "scene"));
    }
  }

  await writeJson(path.join(projectDir, "project.json"), project);
  return project;
}

export async function readProject(projectId: string): Promise<ProjectRecord> {
  return JSON.parse(await readFile(path.join(getProjectDir(projectId), "project.json"), "utf8"));
}

export async function writePlan(projectId: string, plan: StoryboardPlan) {
  await writeJson(path.join(getProjectDir(projectId), "plan.json"), plan);
}

export async function readPlan(projectId: string): Promise<StoryboardPlan> {
  return JSON.parse(await readFile(path.join(getProjectDir(projectId), "plan.json"), "utf8"));
}

export async function saveShotImage(projectId: string, shotId: number, bytes: Buffer, extension: string) {
  const shotDir = path.join(getProjectDir(projectId), "shots");
  await mkdir(shotDir, { recursive: true });
  const filePath = path.join(shotDir, `shot-${shotId}.${extension}`);
  await writeFile(filePath, bytes);
  return filePath;
}

function getProjectDir(projectId: string) {
  return path.join(STORAGE_ROOT, projectId);
}

async function saveFileAsset(projectId: string, file: File, kind: ProjectAsset["kind"]): Promise<ProjectAsset> {
  const id = randomUUID();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const fileName = `${kind}-${id}-${safeName}`;
  const filePath = path.join(getProjectDir(projectId), "assets", fileName);
  await writeFile(filePath, Buffer.from(await file.arrayBuffer()));

  return {
    id,
    kind,
    fileName,
    path: filePath,
    mimeType: file.type || "application/octet-stream"
  };
}

async function writeJson(filePath: string, data: unknown) {
  await writeFile(filePath, JSON.stringify(data, null, 2));
}
