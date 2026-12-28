import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file provided" }, { status: 400 });

  const isVideo = file.type === "video/mp4";
  const isImage = IMAGE_TYPES.has(file.type);
  if (!isVideo && !isImage) return NextResponse.json({ error: "Only images and MP4 video files are allowed" }, { status: 400 });
  const maxSize = isVideo ? 15 * 1024 * 1024 : 5 * 1024 * 1024;
  if (file.size > maxSize) return NextResponse.json({ error: `File exceeds ${isVideo ? "15MB" : "5MB"} limit` }, { status: 400 });

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;
  if (cloudName && uploadPreset) {
    const cloudinaryForm = new FormData();
    cloudinaryForm.set("file", file);
    cloudinaryForm.set("upload_preset", uploadPreset);
    const resourceType = isVideo ? "video" : "image";
    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`, { method: "POST", body: cloudinaryForm });
    const result = await response.json();
    if (!response.ok) return NextResponse.json({ error: result.error?.message || "Cloudinary upload failed" }, { status: 502 });
    return NextResponse.json({ url: result.secure_url, publicId: result.public_id, resourceType });
  }

  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Cloudinary is required in production; configure CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET" }, { status: 503 });
  }

  const extension = isVideo ? "mp4" : file.type.split("/")[1] === "jpeg" ? "jpg" : file.type.split("/")[1];
  const directory = path.join(process.cwd(), "public", "uploads");
  await mkdir(directory, { recursive: true });
  const filename = `${randomUUID()}.${extension}`;
  await writeFile(path.join(directory, filename), Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ url: `/uploads/${filename}`, resourceType: isVideo ? "video" : "image" });
}
