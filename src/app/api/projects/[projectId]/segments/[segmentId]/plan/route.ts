import { NextResponse } from "next/server";
import { createStoryboardPlan } from "@/lib/ai/deepseek";
import { createChatGPTStoryboardPrompt } from "@/lib/storyboard/chatgpt-prompt";
import { readSegment, writeSegmentPlan } from "@/lib/storage/segments";

type RouteContext = {
  params: Promise<{ projectId: string; segmentId: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const { projectId, segmentId } = await context.params;
  const segment = await readSegment(projectId, segmentId);
  const script = [segment.storyOutline, segment.script].filter(Boolean).join("\n\n");

  if (!script.trim()) {
    return NextResponse.json({ error: "请先填写故事大纲或剧本文案" }, { status: 400 });
  }

  const plan = await createStoryboardPlan({
    script,
    characterNotes: segment.characterNotes,
    sceneNotes: segment.sceneNotes
  });
  const storyboardPrompt = createChatGPTStoryboardPrompt(plan);

  await writeSegmentPlan(projectId, segmentId, plan, storyboardPrompt);
  return NextResponse.json({ plan, storyboardPrompt });
}
