import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

interface UploadDoc {
  _id: ObjectId;
  userId: string;
  filename: string;
  storagePath: string;
  result: {
    category: string;
    diseaseKey?: string;
    suggestedMedicine?: string;
    label?: string;
  };
  createdAt: Date;
}

const DEFAULT_LIMIT = 50;

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "farmer") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(
      Math.max(parseInt(searchParams.get("limit") ?? String(DEFAULT_LIMIT), 10) || DEFAULT_LIMIT,
        1
      ),
      100
    );
    const db = await getDb();
    const list = await db
      .collection<UploadDoc>("uploads")
      .find({ userId: session.userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();
    const uploads = list.map((doc) => ({
      _id: doc._id.toString(),
      filename: doc.filename,
      storagePath: doc.storagePath,
      result: doc.result,
      createdAt: doc.createdAt,
    }));
    return NextResponse.json({ uploads });
  } catch (err) {
    console.error("Uploads list error:", err);
    return NextResponse.json({ error: "Failed to list uploads" }, { status: 500 });
  }
}
