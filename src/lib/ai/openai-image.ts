import OpenAI from "openai";
import type { StoryboardPlan, StoryboardShot } from "@/lib/storyboard/schema";

type GeneratedImage = {
  bytes: Buffer;
  extension: "png" | "svg";
  mimeType: string;
};

export async function generateShotImage(plan: StoryboardPlan, shot: StoryboardShot): Promise<GeneratedImage> {
  if (!process.env.OPENAI_API_KEY) {
    return createSvgPlaceholder(plan, shot);
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const response = await client.images.generate({
    model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-1.5",
    prompt: shot.imagePrompt,
    size: "1536x1024",
    quality: "high"
  });

  const b64 = response.data?.[0]?.b64_json;
  if (!b64) {
    throw new Error("OpenAI image generation returned no image data.");
  }

  return {
    bytes: Buffer.from(b64, "base64"),
    extension: "png",
    mimeType: "image/png"
  };
}

function createSvgPlaceholder(plan: StoryboardPlan, shot: StoryboardShot): GeneratedImage {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1024" viewBox="0 0 1536 1024">
  <defs>
    <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0%" stop-color="#f7fbff"/>
      <stop offset="100%" stop-color="#d8ecff"/>
    </linearGradient>
  </defs>
  <rect width="1536" height="1024" rx="42" fill="url(#bg)"/>
  <rect x="72" y="72" width="1392" height="880" rx="36" fill="rgba(255,255,255,0.72)" stroke="#78bdf3" stroke-width="4"/>
  <text x="112" y="150" font-size="52" font-family="Arial, sans-serif" fill="#17324d">Shot ${shot.id} / ${plan.title}</text>
  <text x="112" y="240" font-size="42" font-family="Arial, sans-serif" fill="#24506f">${escapeXml(shot.shotSize)} · ${escapeXml(shot.camera)} · ${shot.durationSeconds}s</text>
  <foreignObject x="112" y="310" width="1312" height="520">
    <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Arial,sans-serif;font-size:46px;line-height:1.45;color:#17324d;">
      <p>${escapeXml(shot.visual)}</p>
      <p>${escapeXml(shot.action)}</p>
      <p>${escapeXml(shot.dialogue || "无台词")}</p>
    </div>
  </foreignObject>
</svg>`;

  return {
    bytes: Buffer.from(svg),
    extension: "svg",
    mimeType: "image/svg+xml"
  };
}

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}
