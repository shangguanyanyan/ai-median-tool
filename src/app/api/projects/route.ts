import { NextResponse } from "next/server";
import { createProject, listProjects } from "@/lib/storage/projects";

export async function GET() {
  const projects = await listProjects();
  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const name = String(formData.get("name") || "").trim();

  if (!name) {
    return NextResponse.json({ error: "项目名称不能为空" }, { status: 400 });
  }

  const project = await createProject(formData);
  return NextResponse.json({ project });
}
