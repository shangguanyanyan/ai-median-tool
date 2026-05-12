import type { StoryboardPlan } from "./schema";

export function createChatGPTStoryboardPrompt(plan: StoryboardPlan) {
  const characters = plan.characters
    .map((character) =>
      [
        `- ${character.name}：${character.role || "主要角色"}`,
        character.appearance ? `  造型：${character.appearance}` : "",
        character.emotionArc ? `  情绪弧线：${character.emotionArc}` : ""
      ]
        .filter(Boolean)
        .join("\n")
    )
    .join("\n");

  const scenes = plan.scenes
    .map((scene) =>
      [
        `- ${scene.name}：${scene.description}`,
        scene.lighting ? `  光影：${scene.lighting}` : "",
        scene.props.length > 0 ? `  道具：${scene.props.join("、")}` : ""
      ]
        .filter(Boolean)
        .join("\n")
    )
    .join("\n");

  const shots = plan.shots
    .map(
      (shot) =>
        `${shot.id}. ${shot.durationSeconds}s｜${shot.shotSize}｜${shot.camera}｜画面：${shot.visual}｜动作：${shot.action}｜台词/旁白：${shot.dialogue || "无"}`
    )
    .join("\n");

  return `请根据以下剧本和分镜计划，生成一张 16:9 横版故事版设定图。不需要再向我提问，直接生成图片。

重要：如果我在 ChatGPT 中同时上传了角色参考图或场景参考图，请优先参考上传图片，保持人物脸型、年龄、发型、服装、主场景空间关系一致。如果没有上传参考图，请严格根据文字设定生成。

整体视觉风格：
- 浅色高级信息图风格，浅蓝 + 白色版式，冰蓝细边框，半透明玻璃卡片。
- 专业影视前期故事板，排版干净统一，三栏结构 + 底部信息条。
- 真人电影感写实，真实人物，自然光影，角色前后一致。
- 中文文字要短、清晰、可读，不要大段文字，不要乱码，不要水印，不要 logo。

故事标题：${plan.title}
原始剧本：${plan.sourceScript}
总时长：${plan.estimatedDurationSeconds} 秒
镜头数：${plan.recommendedShotCount} 个
剧情节拍：${plan.beats.join(" / ")}

角色设定：
${characters || "- 根据剧本自动设定主要角色。"}

场景设定：
${scenes || "- 根据剧本自动设定核心场景。"}

画面版式：
左侧：角色 / 造型设定。展示主要角色正面、侧面、情绪特写、动作状态，并配简短中文关键词。
中间：环境与场景设计。展示核心场景大图；下方加入俯视走位图 / 镜头调度图，用箭头和编号表现人物行动与镜头运动。
右侧：分镜板。拆成 ${plan.recommendedShotCount} 个镜头，每格包含画面、动作、台词/旁白、景别、机位、时长。
底部：光影氛围、情绪关键词、音效/节奏、道具细节、总时长说明。

分镜内容：
${shots}

底部信息：
- 光影氛围：${plan.scenes.map((scene) => scene.lighting).filter(Boolean).join("；") || "自然电影光"}
- 情绪关键词：${plan.moodKeywords.join("、") || "压抑、冲突、转折、收束"}
- 音效/节奏：${plan.soundNotes.join("、") || "环境声、停顿、动作声"}
- 连续性要求：${plan.continuityNotes.join("；") || "角色服装、发型、空间关系保持一致"}
- 总时长：${plan.estimatedDurationSeconds} 秒，所有镜头时长相加必须等于 ${plan.estimatedDurationSeconds} 秒。

生成要求：
- 生成一张完整故事版设定图，而不是单独镜头。
- 所有文字只保留必要短句，避免拥挤。
- 镜头之间要有连续剧情感和电影感。
- 不要添加剧本中没有的新角色或无关物体。
- 不要出现英文、乱码、水印、logo。`;
}
