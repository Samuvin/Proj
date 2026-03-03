import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { validateMongoId } from "@/lib/validators";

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

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const db = await getDb();
    const filter =
      session.role === "farmer"
        ? { farmerId: session.userId }
        : { retailerId: session.userId };
    const list = await db
      .collection<OrderDoc>("orders")
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();
    const unreadCount =
      session.role === "retailer"
        ? list.filter((o) => o.readByRetailerAt == null).length
        : 0;
    return NextResponse.json({
      orders: list.map(toJson),
      unreadCount,
    });
  } catch (err) {
    console.error("Orders list error:", err);
    return NextResponse.json({ error: "Failed to list orders" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "farmer") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const machineryId = validateMongoId(body?.machineryId);

    const db = await getDb();
    const machinery = await db.collection("machinery").findOne({
      _id: new ObjectId(machineryId),
      status: "active",
    });
    if (!machinery) {
      return NextResponse.json({ error: "Machinery not found" }, { status: 404 });
    }

    const retailerId = (machinery as unknown as { retailerId: string }).retailerId;
    const result = await db.collection("orders").insertOne({
      farmerId: session.userId,
      machineryId,
      retailerId,
      status: "pending",
      createdAt: new Date(),
      readByRetailerAt: null,
    });

    const inserted = await db
      .collection<OrderDoc>("orders")
      .findOne({ _id: result.insertedId });
    if (!inserted) {
      return NextResponse.json({ error: "Insert failed" }, { status: 500 });
    }
    return NextResponse.json(toJson(inserted as OrderDoc), { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid input";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
