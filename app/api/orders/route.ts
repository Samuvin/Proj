import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { validateMongoId } from "@/lib/validators";
import { sendOrderNotificationToRetailer } from "@/lib/email";

interface OrderDoc {
  _id: ObjectId;
  farmerId: string;
  machineryId: string;
  retailerId: string;
  status: string;
  createdAt: Date;
  readByRetailerAt?: Date | null;
}

function toJson(
  doc: OrderDoc,
  extra?: { machineryTitle?: string | null; farmerName?: string | null }
) {
  return {
    _id: doc._id.toString(),
    farmerId: doc.farmerId,
    machineryId: doc.machineryId,
    retailerId: doc.retailerId,
    status: doc.status,
    createdAt: doc.createdAt,
    readByRetailerAt: doc.readByRetailerAt ?? null,
    machineryTitle: extra?.machineryTitle ?? null,
    farmerName: extra?.farmerName ?? null,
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

    const machineryIds = [...new Set(list.map((o) => o.machineryId))];
    const farmerIds = [...new Set(list.map((o) => o.farmerId))];
    const machineryMap = new Map<string, string>();
    const farmerNameMap = new Map<string, string>();

    const machineryDocs = await db
      .collection("machinery")
      .find({ _id: { $in: machineryIds.map((id) => new ObjectId(id)) } })
      .toArray();
    for (const m of machineryDocs) {
      const doc = m as unknown as { _id: ObjectId; title?: string };
      machineryMap.set(doc._id.toString(), doc.title ?? "");
    }

    const userDocs = await db
      .collection("users")
      .find({ _id: { $in: farmerIds.map((id) => new ObjectId(id)) } })
      .toArray();
    for (const u of userDocs) {
      const doc = u as unknown as { _id: ObjectId; name?: string };
      farmerNameMap.set(doc._id.toString(), doc.name ?? "");
    }

    const orders = list.map((doc) =>
      toJson(doc, {
        machineryTitle: machineryMap.get(doc.machineryId) ?? null,
        farmerName: farmerNameMap.get(doc.farmerId) ?? null,
      })
    );

    return NextResponse.json({
      orders,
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

    const machineryTitle = (machinery as unknown as { title: string }).title ?? "Machinery";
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

    const orderId = (inserted as OrderDoc)._id.toString();
    const [retailerUser, farmerUser] = await Promise.all([
      db.collection("users").findOne({ _id: new ObjectId(retailerId) }),
      db.collection("users").findOne({ _id: new ObjectId(session.userId) }),
    ]);
    const retailerEmail = (retailerUser as { email?: string } | null)?.email;
    const farmerName = (farmerUser as { name?: string } | null)?.name ?? "A farmer";
    if (retailerEmail) {
      sendOrderNotificationToRetailer({
        toEmail: retailerEmail,
        machineryTitle,
        farmerName,
        orderId,
      });
    }

    return NextResponse.json(toJson(inserted as OrderDoc), { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid input";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
