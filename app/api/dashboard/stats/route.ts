import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const db = await getDb();
    if (session.role === "farmer") {
      const [uploadsCount, ordersCount] = await Promise.all([
        db.collection("uploads").countDocuments({ userId: session.userId }),
        db.collection("orders").countDocuments({ farmerId: session.userId }),
      ]);
      return NextResponse.json({
        uploads: uploadsCount,
        orders: ordersCount,
      });
    }
    const [machineryCount, ordersCount, unreadCount] = await Promise.all([
      db.collection("machinery").countDocuments({
        retailerId: session.userId,
        status: "active",
      }),
      db.collection("orders").countDocuments({ retailerId: session.userId }),
      db.collection("orders").countDocuments({
        retailerId: session.userId,
        readByRetailerAt: null,
      }),
    ]);
    return NextResponse.json({
      machinery: machineryCount,
      orders: ordersCount,
      unreadOrders: unreadCount,
    });
  } catch (err) {
    console.error("Dashboard stats error:", err);
    return NextResponse.json(
      { error: "Failed to load stats" },
      { status: 500 }
    );
  }
}
