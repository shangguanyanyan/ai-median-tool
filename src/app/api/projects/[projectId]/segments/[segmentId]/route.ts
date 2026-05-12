import { NextResponse } from "next/server";
import { readOptionalSegmentPlan, readOptionalSegmentPrompt, readSegment, updateSegment } from "@/lib/storage/segments";

type RouteContext = {
  params: Promise<{ projectId: string; segmentId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { projectId, segmentId } = await context.params;
  const segment = await readSegment(projectId, segmentId);
  const plan = await readOptionalSegmentPlan(projectId, segmentId);
  const storyboardPrompt = await readOptionalSegmentPrompt(projectId, segmentId);

  return NextResponse.json({ segment, plan, storyboardPrompt });
}

export async function PATCH(request: Request, context: RouteContext) {
  const { projectId, segmentId } = await context.params;
  const formData = await request.formData();
  const segment = await updateSegment(projectId, segmentId, formData);

  return NextResponse.json({ segment });
}
