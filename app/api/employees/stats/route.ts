import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("office_management");
    const employeesCollection = db.collection("employees");

    const totalEmployees = await employeesCollection.countDocuments();
    const activeEmployees = await employeesCollection.countDocuments({
      status: "active",
    });
    const inactiveEmployees = await employeesCollection.countDocuments({
      status: "inactive",
    });
    const onLeaveEmployees = await employeesCollection.countDocuments({
      status: "onLeave",
    });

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
