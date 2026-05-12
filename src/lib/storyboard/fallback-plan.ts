import type { StoryboardPlan } from "./schema";

type FallbackPlanInput = {
  script: string;
  characterNotes?: string;
  sceneNotes?: string;
};

export function createFallbackPlan(input: FallbackPlanInput): StoryboardPlan {
  const script = input.script.trim();
  const characterNotes = input.characterNotes?.trim() || "主要角色根据上传参考图保持一致";
  const sceneNotes = input.sceneNotes?.trim() || "主场景根据上传参考图保持一致";

  return {
    version: "1.0",
    title: "本地分镜草案",
    sourceScript: script,
    estimatedDurationSeconds: 15,
    recommendedShotCount: 6,
    planReason: "本地 fallback：按短视频 15 秒节奏拆成建立关系、冲突升级、情绪反击和冷却收束。",
    characters: [
      {
        id: "character-a",
        name: "角色A",
        role: "冲突发起者",
        appearance: characterNotes,
        emotionArc: "克制质问到情绪爆发",
        referenceAssetIds: []
      },
      {
        id: "character-b",
        name: "角色B",
        role: "被质问者",
        appearance: characterNotes,
        emotionArc: "回避、防御、反击、沉默",
        referenceAssetIds: []
      }
    ],
    scenes: [
      {
        id: "scene-main",
        name: "主场景",
        description: sceneNotes,
        lighting: "自然电影光，主光与环境光形成情绪反差",
        props: ["手机", "水杯", "桌面道具"],
        referenceAssetIds: []
      }
    ],
    beats: ["建立场景", "提出质问", "回避解释", "冲突爆发", "情绪反击", "关系冷却"],
    shots: [
      {
        id: 1,
        durationSeconds: 2,
        purpose: "建立空间和人物关系",
        visual: "主场景全景，两位角色保持距离",
        action: "两人沉默对峙，气氛压抑",
        dialogue: "",
        shotSize: "全景",
        camera: "固定机位",
        imagePrompt: buildShotPrompt(script, "全景建立场景，两位角色沉默对峙")
      },
      {
        id: 2,
        durationSeconds: 3,
        purpose: "抛出核心冲突",
        visual: "角色A中景，身体前倾",
        action: "角色A开始质问",
        dialogue: "你昨晚去哪了？",
        shotSize: "中景",
        camera: "侧面机位",
        imagePrompt: buildShotPrompt(script, "角色A中景质问，表情疲惫而压抑")
      },
      {
        id: 3,
        durationSeconds: 2,
        purpose: "表现被质问者压力",
        visual: "角色B近景，回避视线",
        action: "角色B握紧手边物品，克制情绪",
        dialogue: "我只是想静一静。",
        shotSize: "近景",
        camera: "反打机位",
        imagePrompt: buildShotPrompt(script, "角色B近景回避视线，压抑委屈")
      },
      {
        id: 4,
        durationSeconds: 3,
        purpose: "冲突升级到爆发点",
        visual: "桌面特写，动作打破安静",
        action: "角色A拍桌或猛然起身",
        dialogue: "你一整晚不回家！",
        shotSize: "特写",
        camera: "手持微晃",
        imagePrompt: buildShotPrompt(script, "冲突爆发，桌面道具震动，电影感特写")
      },
      {
        id: 5,
        durationSeconds: 2,
        purpose: "给出情绪反击",
        visual: "角色B情绪特写",
        action: "角色B眼眶泛红但保持克制",
        dialogue: "你从没真正听我说。",
        shotSize: "特写",
        camera: "低机位",
        imagePrompt: buildShotPrompt(script, "角色B情绪特写，委屈但坚定")
      },
      {
        id: 6,
        durationSeconds: 3,
        purpose: "冷却收束，留下余味",
        visual: "两人重新回到空间远景",
        action: "两人隔着距离沉默，环境光变冷",
        dialogue: "爱在质问里失温。",
        shotSize: "远景",
        camera: "缓慢拉远",
        imagePrompt: buildShotPrompt(script, "远景收束，两人沉默疏离，冷色电影光")
      }
    ],
    moodKeywords: ["压抑", "误解", "爆发", "冷却"],
    soundNotes: ["低频环境声", "短暂停顿", "道具轻响"],
    continuityNotes: ["保持角色服装、发型、年龄一致", "保持主场景空间关系一致"]
  };
}

function buildShotPrompt(script: string, shotDirection: string) {
  return [
    "电影感写实分镜画面，不要文字，不要字幕，不要水印。",
    `剧本：${script}`,
    `镜头要求：${shotDirection}`,
    "保持人物身份、服装、发型和主场景连续一致。",
    "16:9 横版构图，自然光影，真实人物，专业影视前期故事板质感。"
  ].join("\n");
}
