import Link from "next/link";
import { notFound } from "next/navigation";
import { listSegments } from "@/lib/storage/segments";
import { readProject } from "@/lib/storage/projects";
import { ProjectSegmentsClient } from "./ProjectSegmentsClient";

type ProjectPageProps = {
  params: Promise<{ projectId: string }>;
};

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { projectId } = await params;
  const project = await readProjectOrNull(projectId);

  if (!project) {
    notFound();
  }

  const segments = await listSegments(projectId);

  return (
    <main className="shell">
      <section className="hero compact-hero">
        <Link className="back-link" href="/">
          返回项目列表
        </Link>
        <p className="eyebrow">Project</p>
        <h1>{project.name}</h1>
        <p className="lead">一个项目可以包含多个视频段落情节。每个情节独立维护故事大纲、参考场景、角色信息、分镜表和故事版提示词。</p>
      </section>

      <ProjectSegmentsClient projectId={projectId} initialSegments={segments} />
    </main>
  );
}

async function readProjectOrNull(projectId: string) {
  try {
    return await readProject(projectId);
  } catch {
    return null;
  }
}
