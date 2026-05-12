import Link from "next/link";
import { notFound } from "next/navigation";
import { readOptionalSegmentPlan, readOptionalSegmentPrompt, readSegment } from "@/lib/storage/segments";
import { SegmentEditor } from "./SegmentEditor";

type SegmentPageProps = {
  params: Promise<{ projectId: string; segmentId: string }>;
};

export default async function SegmentPage({ params }: SegmentPageProps) {
  const { projectId, segmentId } = await params;
  const segment = await readSegmentOrNull(projectId, segmentId);

  if (!segment) {
    notFound();
  }

  const plan = await readOptionalSegmentPlan(projectId, segmentId);
  const storyboardPrompt = await readOptionalSegmentPrompt(projectId, segmentId);

  return (
    <main className="shell">
      <section className="hero compact-hero">
        <Link className="back-link" href={`/projects/${projectId}`}>
          返回情节列表
        </Link>
        <p className="eyebrow">Segment</p>
        <h1>{segment.title}</h1>
        <p className="lead">维护这个视频段落的故事内容，并生成可再次查看的分镜表和故事版提示词。</p>
      </section>

      <SegmentEditor
        projectId={projectId}
        segmentId={segmentId}
        initialSegment={segment}
        initialPlan={plan}
        initialPrompt={storyboardPrompt}
      />
    </main>
  );
}

async function readSegmentOrNull(projectId: string, segmentId: string) {
  try {
    return await readSegment(projectId, segmentId);
  } catch {
    return null;
  }
}
