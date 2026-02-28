import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB || "omdb");

    // Try employees collection first, fallback to users collection
    let collection;
    let collectionName = "users";
    try {
      collection = db.collection("users");
      await collection.countDocuments();
    } catch {
      collection = db.collection("users");
      collectionName = "users";
    }

    const totalEmployees = await collection.countDocuments();

    // Count by status - handle both possible status values
    let activeEmployees = 0;
    let inactiveEmployees = 0;
    let onLeaveEmployees = 0;

    try {
      // Try with "active", "inactive", "on_leave" (from leave types)
      activeEmployees = await collection.countDocuments({
        $or: [{ status: "active" }, { status: "Active" }],
      });
      inactiveEmployees = await collection.countDocuments({
        $or: [{ status: "inactive" }, { status: "Inactive" }],
      });
      onLeaveEmployees = await collection.countDocuments({
        $or: [
          { status: "on_leave" },
          { status: "onLeave" },
          { status: "On Leave" },
        ],
      });
    } catch (e) {
      // If status field doesn't exist or query fails, assume all are active
      activeEmployees = totalEmployees;
    }

    return NextResponse.json({
      success: true,
      data: {
        totalEmployees,
        activeEmployees,
        inactiveEmployees,
        onLeaveEmployees,
      },
    });
  } catch (error) {
    console.error("Error fetching employee stats:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch employee stats" },
      { status: 500 },
    );
  }
}
