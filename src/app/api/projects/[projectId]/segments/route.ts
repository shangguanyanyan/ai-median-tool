import { NextResponse } from "next/server";
import { createSegment, listSegments } from "@/lib/storage/segments";

type RouteContext = {
  params: Promise<{ projectId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { projectId } = await context.params;
  const segments = await listSegments(projectId);
  return NextResponse.json({ segments });
}

export async function POST(request: Request, context: RouteContext) {
  const { projectId } = await context.params;
  const formData = await request.formData();
  const title = String(formData.get("title") || "").trim();

  if (!title) {
    return NextResponse.json({ error: "情节标题不能为空" }, { status: 400 });
  }

  const segment = await createSegment(projectId, formData);
  return NextResponse.json({ segment });
}
