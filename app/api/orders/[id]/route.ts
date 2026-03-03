import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { validateMongoId, validateOrderStatus } from "@/lib/validators";

interface OrderDoc {
  _id: ObjectId;
  farmerId: string;
  machineryId: string;
  retailerId: string;
  status: string;
  createdAt: Date;
  readByRetailerAt?: Date | null;
}

function toJson(doc: OrderDoc) {
  return {
    _id: doc._id.toString(),
    farmerId: doc.farmerId,
    machineryId: doc.machineryId,
    retailerId: doc.retailerId,
    status: doc.status,
    createdAt: doc.createdAt,
    readByRetailerAt: doc.readByRetailerAt ?? null,
  };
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
    const updates: { readByRetailerAt?: Date; status?: string } = {};
    if (body?.read === true) {
      updates.readByRetailerAt = new Date();
    }
    if (body?.status !== undefined) {
      updates.status = validateOrderStatus(body.status);
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No updates" }, { status: 400 });
    }

    const db = await getDb();
    const result = await db.collection<OrderDoc>("orders").findOneAndUpdate(
      { _id: new ObjectId(id), retailerId: session.userId },
      { $set: updates },
      { returnDocument: "after" }
    );
    if (!result) {
      return NextResponse.json({ error: "Not found or not owner" }, { status: 404 });
    }
    return NextResponse.json(toJson(result as OrderDoc));
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid ID";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
