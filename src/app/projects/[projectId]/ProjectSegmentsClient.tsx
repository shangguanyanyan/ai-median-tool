"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

type SegmentSummary = {
  id: string;
  title: string;
  storyOutline: string;
  createdAt: string;
  hasPlan: boolean;
  estimatedDurationSeconds?: number;
  recommendedShotCount?: number;
};

type ProjectSegmentsClientProps = {
  projectId: string;
  initialSegments: SegmentSummary[];
};

export function ProjectSegmentsClient({ projectId, initialSegments }: ProjectSegmentsClientProps) {
  const [segments, setSegments] = useState(initialSegments);
  const [showCreate, setShowCreate] = useState(false);
  const [status, setStatus] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  async function createSegment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsBusy(true);
    setStatus("正在创建情节...");

    try {
      const form = event.currentTarget;
      const response = await fetch(`/api/projects/${projectId}/segments`, {
        method: "POST",
        body: new FormData(form)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "创建情节失败");
      }

      setSegments((current) => [
        {
          ...data.segment,
          hasPlan: false
        },
        ...current
      ]);
      form.reset();
      setShowCreate(false);
      setStatus("情节已创建");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "创建情节失败");
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <section className="panel">
      <div className="plan-head">
        <div>
          <p className="eyebrow">Segments</p>
          <h2>视频段落情节</h2>
        </div>
        <button type="button" disabled={isBusy} onClick={() => setShowCreate((value) => !value)}>
          {showCreate ? "取消创建" : "创建情节"}
        </button>
      </div>

      {showCreate && (
        <form onSubmit={createSegment} className="create-project-form">
          <label>
            情节标题
            <input name="title" required placeholder="例如：餐厅争吵开场" />
          </label>
          <button disabled={isBusy}>{isBusy ? "创建中..." : "确认创建"}</button>
        </form>
      )}

      <div className="project-list">
        {segments.length === 0 ? (
          <div className="empty-state">当前项目还没有情节。点击右上角“创建情节”开始。</div>
        ) : (
          segments.map((segment) => (
            <article key={segment.id} className="project-card">
              <div>
                <h3>{segment.title}</h3>
                <p>{segment.storyOutline || "尚未填写故事大纲"}</p>
                <div className="project-meta">
                  <span>{new Date(segment.createdAt).toLocaleString()}</span>
                  <span>{segment.hasPlan ? "已有分镜表" : "未生成分镜"}</span>
                  {segment.estimatedDurationSeconds && <span>{segment.estimatedDurationSeconds}s</span>}
                  {segment.recommendedShotCount && <span>{segment.recommendedShotCount} 镜</span>}
                </div>
              </div>
              <Link className="link-button" href={`/projects/${projectId}/segments/${segment.id}`}>
                进入情节
              </Link>
            </article>
          ))
        )}
      </div>

      {status && <div className="status">{status}</div>}
    </section>
  );
}
