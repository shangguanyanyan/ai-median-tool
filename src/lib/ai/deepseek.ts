import OpenAI from "openai";
import { createFallbackPlan } from "@/lib/storyboard/fallback-plan";
import { validateStoryboardPlan, type StoryboardPlan } from "@/lib/storyboard/schema";

type PlanInput = {
  script: string;
  characterNotes?: string;
  sceneNotes?: string;
};

export async function createStoryboardPlan(input: PlanInput): Promise<StoryboardPlan> {
  if (!process.env.DEEPSEEK_API_KEY) {
    return createFallbackPlan(input);
  }

  const client = new OpenAI({
    apiKey: process.env.DEEPSEEK_API_KEY,
    baseURL: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com"
  });

  try {
    const response = await client.chat.completions.create(
      {
        model: process.env.DEEPSEEK_MODEL || "deepseek-v4-flash",
        temperature: 0.4,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "你是影视分镜导演。只输出 JSON，不要 Markdown。必须生成符合 schema 的 15 秒短视频分镜计划：镜头数 6-8，单镜头 1-3 秒，镜头时长总和必须等于 estimatedDurationSeconds。"
          },
          {
            role: "user",
            content: JSON.stringify({
              schema: {
                version: "1.0",
                title: "string",
                sourceScript: "string",
                estimatedDurationSeconds: 15,
                recommendedShotCount: "number",
                planReason: "string",
                characters: [
                  {
                    id: "string",
                    name: "string",
                    role: "string",
                    appearance: "string",
                    emotionArc: "string",
                    referenceAssetIds: []
                  }
                ],
                scenes: [
                  {
                    id: "string",
                    name: "string",
                    description: "string",
                    lighting: "string",
                    props: ["string"],
                    referenceAssetIds: []
                  }
                ],
                beats: ["string"],
                shots: [
                  {
                    id: 1,
                    durationSeconds: 2,
                    purpose: "string",
                    visual: "string",
                    action: "string",
                    dialogue: "string",
                    shotSize: "string",
                    camera: "string",
                    imagePrompt: "string"
                  }
                ],
                moodKeywords: ["string"],
                soundNotes: ["string"],
                continuityNotes: ["string"]
              },
              input
            })
          }
        ]
      },
      {
        timeout: Number(process.env.DEEPSEEK_TIMEOUT_MS || 60_000)
      }
    );

    const content = response.choices[0]?.message.content;
    if (!content) {
      throw new Error("DeepSeek returned an empty storyboard plan.");
    }

    return validateStoryboardPlan(JSON.parse(content));
  } catch (error) {
    console.warn("DeepSeek planning failed, using local fallback plan.", getErrorMessage(error));
    return createFallbackPlan(input);
  }
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}
