import { NextResponse } from "next/server";
import { createStoryboardPlan } from "@/lib/ai/deepseek";
import { createChatGPTStoryboardPrompt } from "@/lib/storyboard/chatgpt-prompt";
import { readOptionalPlan, readProject, writePlan } from "@/lib/storage/projects";

type RouteContext = {
  params: Promise<{ projectId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { projectId } = await context.params;
  const plan = await readOptionalPlan(projectId);

  if (!plan) {
    return NextResponse.json({ error: "plan not found" }, { status: 404 });
  }

  return NextResponse.json({
    plan,
    storyboardPrompt: createChatGPTStoryboardPrompt(plan)
  });
}

export async function POST(_request: Request, context: RouteContext) {
  const { projectId } = await context.params;
  const project = await readProject(projectId);

  if (!project.script.trim()) {
    return NextResponse.json({ error: "项目还没有剧本，暂时不能生成分镜计划" }, { status: 400 });
  }

  const plan = await createStoryboardPlan({
    script: project.script,
    characterNotes: project.characterNotes,
    sceneNotes: project.sceneNotes
  });

  await writePlan(projectId, plan);
  return NextResponse.json({
    plan,
    storyboardPrompt: createChatGPTStoryboardPrompt(plan)
  });
}
