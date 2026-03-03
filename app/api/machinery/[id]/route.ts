import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { validateMongoId } from "@/lib/validators";
import {
  validateMachineryTitle,
  validateMachineryDescription,
  validatePrice,
} from "@/lib/validators";

interface MachineryDoc {
  _id: ObjectId;
  retailerId: string;
  title: string;
  description: string;
  price: number;
  imageUrls: string[];
  createdAt: Date;
  status: string;
}

function toJson(doc: MachineryDoc) {
  return {
    _id: doc._id.toString(),
    retailerId: doc.retailerId,
    title: doc.title,
    description: doc.description,
    price: doc.price,
    imageUrls: doc.imageUrls ?? [],
    createdAt: doc.createdAt,
    status: doc.status ?? "active",
  };
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const id = validateMongoId((await params).id);
  try {
    const db = await getDb();
    const doc = await db
      .collection<MachineryDoc>("machinery")
      .findOne({ _id: new ObjectId(id) });
    if (!doc) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(toJson(doc as MachineryDoc));
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid ID";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "retailer") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = validateMongoId((await params).id);
  try {
    const body = await request.json();
    const updates: Partial<MachineryDoc> = {};
    if (body?.title !== undefined) updates.title = validateMachineryTitle(body.title);
    if (body?.description !== undefined) updates.description = validateMachineryDescription(body.description);
    if (body?.price !== undefined) updates.price = validatePrice(body.price);
    if (Array.isArray(body?.imageUrls)) {
      updates.imageUrls = (body.imageUrls as string[])
        .filter((u): u is string => typeof u === "string")
        .slice(0, 10);
    }

    const db = await getDb();
    const result = await db.collection<MachineryDoc>("machinery").findOneAndUpdate(
      { _id: new ObjectId(id), retailerId: session.userId },
      { $set: updates },
      { returnDocument: "after" }
    );
    if (!result) {
      return NextResponse.json({ error: "Not found or not owner" }, { status: 404 });
    }
    return NextResponse.json(toJson(result as MachineryDoc));
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid input";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "retailer") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = validateMongoId((await params).id);
  try {
    const db = await getDb();
    const result = await db.collection<MachineryDoc>("machinery").findOneAndUpdate(
      { _id: new ObjectId(id), retailerId: session.userId },
      { $set: { status: "inactive" } },
      { returnDocument: "after" }
    );
    if (!result) {
      return NextResponse.json({ error: "Not found or not owner" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid ID";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
