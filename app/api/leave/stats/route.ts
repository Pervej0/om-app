import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(request: NextRequest) {
  try {
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB || "omdb");
    const collection = db.collection("leaves");

    const [total, pending, approved, rejected] = await Promise.all([
      collection.countDocuments({}),
      collection.countDocuments({ status: "pending" }),
      collection.countDocuments({ status: "approved" }),
      collection.countDocuments({ status: "rejected" }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        total,
        pending,
        approved,
        rejected,
      },
    });
  } catch (error) {
    console.error("Error fetching leave stats:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch leave stats" },
      { status: 500 },
    );
  }
}
