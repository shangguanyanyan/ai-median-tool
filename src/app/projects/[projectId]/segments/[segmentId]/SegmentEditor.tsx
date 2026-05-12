"use client";

import { FormEvent, useState } from "react";

type SegmentRecord = {
  id: string;
  title: string;
  storyOutline: string;
  script: string;
  characterNotes: string;
  sceneNotes: string;
};

type Shot = {
  id: number;
  durationSeconds: number;
  purpose: string;
  visual: string;
  action: string;
  dialogue: string;
  shotSize: string;
  camera: string;
};

type StoryboardPlan = {
  title: string;
  estimatedDurationSeconds: number;
  recommendedShotCount: number;
  planReason: string;
  shots: Shot[];
};

type SegmentEditorProps = {
  projectId: string;
  segmentId: string;
  initialSegment: SegmentRecord;
  initialPlan: StoryboardPlan | null;
  initialPrompt: string;
};

export function SegmentEditor({
  projectId,
  segmentId,
  initialSegment,
  initialPlan,
  initialPrompt
}: SegmentEditorProps) {
  const [segment, setSegment] = useState(initialSegment);
  const [plan, setPlan] = useState(initialPlan);
  const [storyboardPrompt, setStoryboardPrompt] = useState(initialPrompt);
  const [status, setStatus] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  async function saveSegment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsBusy(true);
    setStatus("正在保存情节内容...");

    try {
      const response = await fetch(`/api/projects/${projectId}/segments/${segmentId}`, {
        method: "PATCH",
        body: new FormData(event.currentTarget)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "保存失败");
      }

      setSegment(data.segment);
      setStatus("情节内容已保存");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "保存失败");
    } finally {
      setIsBusy(false);
    }
  }

  async function generateStoryboard() {
    setIsBusy(true);
    setStatus("正在生成分镜表和故事版提示词...");

    try {
      const response = await fetch(`/api/projects/${projectId}/segments/${segmentId}/plan`, {
        method: "POST"
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "生成失败");
      }

      setPlan(data.plan);
      setStoryboardPrompt(data.storyboardPrompt || "");
      setStatus("分镜表和故事版提示词已生成");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "生成失败");
    } finally {
      setIsBusy(false);
    }
  }

  async function copyPrompt() {
    await navigator.clipboard.writeText(storyboardPrompt);
    setStatus("故事版提示词已复制");
  }

  return (
    <>
      <section className="panel">
        <div className="plan-head">
          <div>
            <p className="eyebrow">Segment Inputs</p>
            <h2>情节内容</h2>
          </div>
          <button type="button" disabled={isBusy} onClick={generateStoryboard}>
            {isBusy ? "处理中..." : "生成分镜表和提示词"}
          </button>
        </div>

        <form onSubmit={saveSegment} className="segment-form">
          <label>
            情节标题
            <input name="title" required defaultValue={segment.title} />
          </label>

          <label>
            故事大纲
            <textarea
              name="storyOutline"
              rows={5}
              defaultValue={segment.storyOutline}
              placeholder="这个情节发生什么？冲突、转折、情绪目标是什么？"
            />
          </label>

          <label>
            剧本文案
            <textarea name="script" rows={7} defaultValue={segment.script} placeholder="可以是对白、旁白或完整剧情描述" />
          </label>

          <label>
            角色设定
            <textarea
              name="characterNotes"
              rows={5}
              defaultValue={segment.characterNotes}
              placeholder="角色身份、年龄、造型、关系、情绪状态"
            />
          </label>

          <label>
            参考场景 / 道具 / 光影
            <textarea
              name="sceneNotes"
              rows={5}
              defaultValue={segment.sceneNotes}
              placeholder="地点、时代、空间、参考场景、关键道具、光影氛围"
            />
          </label>

          <button disabled={isBusy}>{isBusy ? "保存中..." : "保存情节内容"}</button>
        </form>

        {status && <div className="status">{status}</div>}
      </section>

      <section className="panel">
        <div className="plan-head">
          <div>
            <p className="eyebrow">Storyboard Table</p>
            <h2>分镜表</h2>
          </div>
          {plan && (
            <div className="metrics">
              <span>{plan.estimatedDurationSeconds}s</span>
              <span>{plan.recommendedShotCount} 镜</span>
            </div>
          )}
        </div>

        {!plan ? (
          <div className="empty-state">还没有分镜表。先保存情节内容，再点击“生成分镜表和提示词”。</div>
        ) : (
          <>
            <p className="reason">{plan.planReason}</p>
            <div className="table-wrap">
              <table className="shot-table">
                <thead>
                  <tr>
                    <th>镜头</th>
                    <th>时长</th>
                    <th>景别</th>
                    <th>机位</th>
                    <th>画面</th>
                    <th>动作</th>
                    <th>台词/旁白</th>
                    <th>叙事目的</th>
                  </tr>
                </thead>
                <tbody>
                  {plan.shots.map((shot) => (
                    <tr key={shot.id}>
                      <td>{shot.id}</td>
                      <td>{shot.durationSeconds}s</td>
                      <td>{shot.shotSize}</td>
                      <td>{shot.camera}</td>
                      <td>{shot.visual}</td>
                      <td>{shot.action}</td>
                      <td>{shot.dialogue || "无"}</td>
                      <td>{shot.purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <section className="panel prompt-panel">
        <div className="plan-head">
          <div>
            <p className="eyebrow">Storyboard Prompt</p>
            <h2>故事版提示词</h2>
          </div>
          <button type="button" disabled={!storyboardPrompt} onClick={copyPrompt}>
            复制提示词
          </button>
        </div>

        {storyboardPrompt ? (
          <textarea className="prompt-output" readOnly value={storyboardPrompt} rows={22} />
        ) : (
          <div className="empty-state">生成分镜表后，这里会出现可复制的故事版提示词。</div>
        )}
      </section>
    </>
  );
}
