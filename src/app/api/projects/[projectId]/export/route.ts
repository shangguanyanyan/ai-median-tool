import { NextResponse } from "next/server";
import { readPlan } from "@/lib/storage/projects";

type RouteContext = {
  params: Promise<{ projectId: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const { projectId } = await context.params;
  const plan = await readPlan(projectId);

  return NextResponse.json({
    projectId,
    status: "planned",
    message: "Export renderer is intentionally stubbed for MVP phase 1. Next step: render the plan with an HTML/CSS storyboard template and capture it as PNG.",
    plan
  });
}
