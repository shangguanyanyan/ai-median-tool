import { readFile } from "fs/promises";
import { NextResponse } from "next/server";
import { readPlan } from "@/lib/storage/projects";

type RouteContext = {
  params: Promise<{ projectId: string; shotId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { projectId, shotId } = await context.params;
  const numericShotId = Number(shotId);
  const plan = await readPlan(projectId);
  const shot = plan.shots.find((item) => item.id === numericShotId);

  if (!shot?.imagePath) {
    return NextResponse.json({ error: "shot image not found" }, { status: 404 });
  }

  const bytes = await readFile(shot.imagePath);
  const contentType = shot.imagePath.endsWith(".svg") ? "image/svg+xml" : "image/png";

  return new NextResponse(bytes, {
    headers: {
      "content-type": contentType,
      "cache-control": "no-store"
    }
  });
}
