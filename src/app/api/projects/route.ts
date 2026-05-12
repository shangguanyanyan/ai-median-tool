import { NextResponse } from "next/server";
import { createProject } from "@/lib/storage/projects";

export async function POST(request: Request) {
  const formData = await request.formData();
  const script = String(formData.get("script") || "").trim();

  if (!script) {
    return NextResponse.json({ error: "script is required" }, { status: 400 });
  }

  const project = await createProject(formData);
  return NextResponse.json({ project });
}
