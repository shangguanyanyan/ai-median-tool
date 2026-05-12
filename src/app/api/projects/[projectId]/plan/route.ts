import { NextResponse } from "next/server";
import { createStoryboardPlan } from "@/lib/ai/deepseek";
import { readProject, writePlan } from "@/lib/storage/projects";

type RouteContext = {
  params: Promise<{ projectId: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const { projectId } = await context.params;
  const project = await readProject(projectId);

  const plan = await createStoryboardPlan({
    script: project.script,
    characterNotes: project.characterNotes,
    sceneNotes: project.sceneNotes
  });

  await writePlan(projectId, plan);
  return NextResponse.json({ plan });
}
