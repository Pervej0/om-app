import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB || "omdb");

    // Try employees collection first, fallback to users collection
    let collection;
    try {
      collection = db.collection("employees");
      await collection.countDocuments();
    } catch {
      collection = db.collection("users");
    }

    const totalEmployees = await collection.countDocuments();

    // For users collection, count by role
    let activeEmployees = 0;
    let inactiveEmployees = 0;
    let onLeaveEmployees = 0;

    try {
      activeEmployees = await collection.countDocuments({ status: "active" });
      inactiveEmployees = await collection.countDocuments({
        status: "inactive",
      });
      onLeaveEmployees = await collection.countDocuments({ status: "onLeave" });
    } catch {
      // If status field doesn't exist, assume all are active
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
