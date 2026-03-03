import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getDiagnosisFromFilename } from "@/lib/diseaseConfig";
import { sanitizeFilename } from "@/lib/validators";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "farmer") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: "Invalid file type. Use image (JPEG, PNG, WebP, GIF)." }, { status: 400 });
  }
  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: "File too large (max 10 MB)" }, { status: 400 });
  }

  let safeFilename: string;
  try {
    safeFilename = sanitizeFilename(file.name);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Invalid filename";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const result = getDiagnosisFromFilename(safeFilename);

  const ext = path.extname(safeFilename) || ".bin";
  const storageName = `${randomUUID()}${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  const storagePath = path.join(uploadDir, storageName);

  try {
    await mkdir(uploadDir, { recursive: true });
    const bytes = await file.arrayBuffer();
    await writeFile(storagePath, Buffer.from(bytes));
  } catch (err) {
    console.error("Upload write failed:", err);
    return NextResponse.json({ error: "Failed to save file" }, { status: 500 });
  }

  const publicPath = `/uploads/${storageName}`;

  try {
    const db = await getDb();
    await db.collection("uploads").insertOne({
      userId: session.userId,
      filename: safeFilename,
      storagePath: publicPath,
      result: {
        category: result.category,
        diseaseKey: result.diseaseKey,
        suggestedMedicine: result.suggestedMedicine,
        label: result.label,
      },
      createdAt: new Date(),
    });
  } catch (err) {
    console.error("Upload DB insert failed:", err);
    return NextResponse.json({ error: "Failed to record upload" }, { status: 500 });
  }

  return NextResponse.json({
    result: {
      category: result.category,
      diseaseKey: result.diseaseKey,
      label: result.label,
      suggestedMedicine: result.suggestedMedicine,
    },
    storagePath: publicPath,
  });
}
