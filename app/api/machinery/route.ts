import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import {
  validateMachineryTitle,
  validateMachineryDescription,
  validatePrice,
  sanitizeSearchQuery,
  parsePriceParam,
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

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: Request) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(request.url);
    const mine = searchParams.get("mine") === "1";
    const db = await getDb();
    const filter: Record<string, unknown> =
      mine && session?.role === "retailer"
        ? { retailerId: session.userId }
        : { status: "active" };

    if (!mine) {
      const q = sanitizeSearchQuery(searchParams.get("q"));
      if (q) {
        filter.title = { $regex: escapeRegex(q), $options: "i" };
      }
      const minPrice = parsePriceParam(searchParams.get("minPrice"));
      const maxPrice = parsePriceParam(searchParams.get("maxPrice"));
      if (minPrice !== null && maxPrice !== null) {
        filter.price = { $gte: minPrice, $lte: maxPrice };
      } else if (minPrice !== null) {
        filter.price = { $gte: minPrice };
      } else if (maxPrice !== null) {
        filter.price = { $lte: maxPrice };
      }
    }

    const list = await db
      .collection<MachineryDoc>("machinery")
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();
    return NextResponse.json({ machinery: list.map(toJson) });
  } catch (err) {
    console.error("Machinery list error:", err);
    return NextResponse.json({ error: "Failed to list machinery" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "retailer") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const title = validateMachineryTitle(body?.title);
    const description = validateMachineryDescription(body?.description ?? "");
    const price = validatePrice(body?.price);
    const imageUrls = Array.isArray(body?.imageUrls)
      ? (body.imageUrls as string[]).filter((u): u is string => typeof u === "string").slice(0, 10)
      : [];

    const db = await getDb();
    const insertDoc = {
      retailerId: session.userId,
      title,
      description,
      price,
      imageUrls,
      createdAt: new Date(),
      status: "active",
    };
    const result = await db.collection("machinery").insertOne(insertDoc);

    const inserted = await db
      .collection<MachineryDoc>("machinery")
      .findOne({ _id: result.insertedId });
    if (!inserted) {
      return NextResponse.json({ error: "Insert failed" }, { status: 500 });
    }
    return NextResponse.json(toJson(inserted), { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid input";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
