"use client";

import { FormEvent, useState } from "react";

type Shot = {
  id: number;
  durationSeconds: number;
  purpose: string;
  visual: string;
  action: string;
  dialogue: string;
  shotSize: string;
  camera: string;
  imagePath?: string;
  imageUrl?: string;
};

type Plan = {
  title: string;
  estimatedDurationSeconds: number;
  recommendedShotCount: number;
  planReason: string;
  beats: string[];
  shots: Shot[];
};

export default function Home() {
  const [projectId, setProjectId] = useState<string>("");
  const [plan, setPlan] = useState<Plan | null>(null);
  const [status, setStatus] = useState("等待输入剧本");
  const [isBusy, setIsBusy] = useState(false);

  async function handleCreateProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsBusy(true);
    setStatus("正在创建项目并生成分镜计划...");

    try {
      const formData = new FormData(event.currentTarget);
      const projectResponse = await fetch("/api/projects", {
        method: "POST",
        body: formData
      });
      const projectData = await projectResponse.json();
      if (!projectResponse.ok) throw new Error(projectData.error || "创建项目失败");

      const nextProjectId = projectData.project.id as string;
      setProjectId(nextProjectId);

      const planResponse = await fetch(`/api/projects/${nextProjectId}/plan`, {
        method: "POST"
      });
      const planData = await planResponse.json();
      if (!planResponse.ok) throw new Error(planData.error || "生成分镜计划失败");

      setPlan(planData.plan);
      setStatus("分镜计划已生成，可以继续生成单镜头图");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "未知错误");
    } finally {
      setIsBusy(false);
    }
  }

  async function generateShot(shotId: number) {
    if (!projectId) return;
    setIsBusy(true);
    setStatus(`正在生成第 ${shotId} 镜...`);

    try {
      const response = await fetch(`/api/projects/${projectId}/shots/${shotId}/generate`, {
        method: "POST"
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "生成镜头失败");

      setPlan((current) =>
        current
          ? {
              ...current,
              shots: current.shots.map((shot) =>
                shot.id === shotId
                  ? {
                      ...shot,
                      imagePath: data.imagePath,
                      imageUrl: data.imageUrl
                    }
                  : shot
              )
            }
          : current
      );
      setStatus(`第 ${shotId} 镜已生成`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "未知错误");
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <main className="shell">
      <section className="hero">
        <p className="eyebrow">Local MVP</p>
        <h1>AI 故事版生成器</h1>
        <p className="lead">
          先让文本模型制定可编辑分镜计划，再按镜头调用图片模型生成画面，最后由网页模板合成完整故事版。
        </p>
      </section>

      <section className="panel">
        <form onSubmit={handleCreateProject} className="input-grid">
          <label>
            剧本文案
            <textarea
              name="script"
              required
              rows={7}
              placeholder="例如：一对夫妻正在餐厅里争吵，男人责怪女人晚上不回家"
            />
          </label>

          <label>
            角色说明
            <textarea name="characterNotes" rows={4} placeholder="可选：角色年龄、关系、服装、情绪" />
          </label>

          <label>
            主场景说明
            <textarea name="sceneNotes" rows={4} placeholder="可选：场景、时间、光影、关键道具" />
          </label>

          <label>
            角色参考图
            <input name="characterImages" type="file" accept="image/*" multiple />
          </label>

          <label>
            场景参考图
            <input name="sceneImages" type="file" accept="image/*" multiple />
          </label>

          <button disabled={isBusy}>{isBusy ? "处理中..." : "生成分镜计划"}</button>
        </form>
        <div className="status">{status}</div>
      </section>

      {plan && (
        <section className="panel plan">
          <div className="plan-head">
            <div>
              <p className="eyebrow">Storyboard Plan</p>
              <h2>{plan.title}</h2>
            </div>
            <div className="metrics">
              <span>{plan.estimatedDurationSeconds}s</span>
              <span>{plan.recommendedShotCount} 镜</span>
            </div>
          </div>

          <p className="reason">{plan.planReason}</p>

          <div className="beats">
            {plan.beats.map((beat) => (
              <span key={beat}>{beat}</span>
            ))}
          </div>

          <div className="shot-list">
            {plan.shots.map((shot) => (
              <article key={shot.id} className="shot-card">
                <div className="shot-number">#{shot.id}</div>
                <div>
                  <h3>
                    {shot.shotSize} · {shot.camera} · {shot.durationSeconds}s
                  </h3>
                  <p>{shot.purpose}</p>
                  <p>{shot.visual}</p>
                  <p>{shot.action}</p>
                  <p className="dialogue">{shot.dialogue || "无台词"}</p>
                  {shot.imagePath && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      className="shot-preview"
                      src={shot.imageUrl || `/api/projects/${projectId}/shots/${shot.id}/image`}
                      alt={`第 ${shot.id} 镜预览`}
                    />
                  )}
                  {shot.imagePath && <p className="path">{shot.imagePath}</p>}
                </div>
                <button disabled={isBusy} onClick={() => generateShot(shot.id)}>
                  {shot.imagePath ? "重新生成" : "生成镜头图"}
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
