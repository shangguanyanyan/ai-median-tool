"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

type ProjectSummary = {
  id: string;
  name: string;
  script: string;
  createdAt: string;
  hasPlan: boolean;
  segmentCount: number;
  title?: string;
  estimatedDurationSeconds?: number;
  recommendedShotCount?: number;
};

export default function Home() {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [status, setStatus] = useState("正在加载项目列表...");
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    void loadProjects();
  }, []);

  async function loadProjects() {
    try {
      const data = await fetchJson<{ projects: ProjectSummary[] }>("/api/projects");
      setProjects(data.projects);
      setStatus(data.projects.length > 0 ? "项目列表已加载" : "还没有项目，先创建一个项目");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "项目列表加载失败");
    }
  }

  async function handleCreateProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsBusy(true);
    setStatus("正在创建项目...");

    try {
      const form = event.currentTarget;
      await fetchJson<{ project: ProjectSummary }>("/api/projects", {
        method: "POST",
        body: new FormData(form)
      });
      form.reset();
      setShowCreate(false);
      await loadProjects();
      setStatus("项目已创建");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "创建项目失败");
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <main className="shell">
      <section className="hero compact-hero">
        <p className="eyebrow">Storyboard Projects</p>
        <h1>项目列表</h1>
        <p className="lead">管理你的故事版项目。点击项目进入分镜列表。</p>
      </section>

      <section className="panel">
        <div className="plan-head">
          <div>
            <p className="eyebrow">Projects</p>
            <h2>全部项目</h2>
          </div>
          <button type="button" disabled={isBusy} onClick={() => setShowCreate((value) => !value)}>
            {showCreate ? "取消创建" : "创建项目"}
          </button>
        </div>

        {showCreate && (
          <form onSubmit={handleCreateProject} className="create-project-form">
            <label>
              项目名称
              <input name="name" required placeholder="例如：餐厅争吵故事版" />
            </label>
            <button disabled={isBusy}>{isBusy ? "创建中..." : "确认创建"}</button>
          </form>
        )}

        <div className="project-list">
          {projects.length === 0 ? (
            <div className="empty-state">暂无项目。点击右上角“创建项目”开始。</div>
          ) : (
            projects.map((project) => (
              <article key={project.id} className="project-card">
                <div>
                  <h3>{project.name}</h3>
                  <p>{project.title || project.script || "尚未创建分镜"}</p>
                  <div className="project-meta">
                    <span>{new Date(project.createdAt).toLocaleString()}</span>
                    <span>{project.segmentCount} 个情节</span>
                    <span>{project.hasPlan ? "旧版分镜" : "新版结构"}</span>
                    {project.estimatedDurationSeconds && <span>{project.estimatedDurationSeconds}s</span>}
                    {project.recommendedShotCount && <span>{project.recommendedShotCount} 镜</span>}
                  </div>
                </div>
                <Link className="link-button" href={`/projects/${project.id}`}>
                  进入项目
                </Link>
              </article>
            ))
          )}
        </div>

        <div className="status">{status}</div>
      </section>
    </main>
  );
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "请求失败");
  }

  return data as T;
}
