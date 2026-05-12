import { NextResponse } from "next/server";
import { generateShotImage } from "@/lib/ai/openai-image";
import { readPlan, saveShotImage, writePlan } from "@/lib/storage/projects";

type RouteContext = {
  params: Promise<{ projectId: string; shotId: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const { projectId, shotId } = await context.params;
  const numericShotId = Number(shotId);
  const plan = await readPlan(projectId);
  const shot = plan.shots.find((item) => item.id === numericShotId);

  if (!shot) {
    return NextResponse.json({ error: "shot not found" }, { status: 404 });
  }

  const image = await generateShotImage(plan, shot);
  const imagePath = await saveShotImage(projectId, shot.id, image.bytes, image.extension);
  shot.imagePath = imagePath;
  await writePlan(projectId, plan);

  return NextResponse.json({
    shotId: shot.id,
    imagePath,
    imageUrl: `/api/projects/${projectId}/shots/${shot.id}/image`,
    mimeType: image.mimeType
  });
}
