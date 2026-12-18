import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const token = process.env.GITHUB_TOKEN;
    const repo = process.env.GITHUB_IMAGE_REPO || "bishalranjan0092-art/divyagyaanganga";
    const branch = process.env.GITHUB_IMAGE_BRANCH || "main";

    if (!token) {
      return NextResponse.json(
        { error: "GITHUB_TOKEN missing in environment variables." },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const base64Content = Buffer.from(bytes).toString("base64");

    const cleanName = (file.name || "image.webp")
      .toLowerCase()
      .replace(/[^a-z0-9.\-_]/g, "-");
    const filePath = `public/uploads/${Date.now()}-${cleanName}`;

    const ghRes = await fetch(
      `https://api.github.com/repos/${repo}/contents/${filePath}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: `Upload media: ${cleanName}`,
          content: base64Content,
          branch,
        }),
      }
    );

    if (!ghRes.ok) {
      const errText = await ghRes.text();
      return NextResponse.json(
        { error: `GitHub upload failed: ${errText}` },
        { status: ghRes.status }
      );
    }

    const url = `https://raw.githubusercontent.com/${repo}/${branch}/${filePath}`;
    return NextResponse.json({ url, path: filePath });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Upload error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
