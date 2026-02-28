import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const leaveType = searchParams.get("leaveType") || "";

    const skip = (page - 1) * limit;

    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB || "omdb");
    const collection = db.collection("leaves");

    const query: any = {};

    if (search) {
      query.employeeName = { $regex: search, $options: "i" };
    }
    if (status) {
      query.status = status;
    }
    if (leaveType) {
      query.leaveType = leaveType;
    }

    const [data, total] = await Promise.all([
      collection
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      collection.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Error fetching leaves:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch leave requests" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { employeeId, employeeName, leaveType, startDate, endDate, reason } =
      body;

    if (!employeeId || !employeeName || !leaveType || !startDate || !endDate) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 },
      );
    }

    // Calculate days between start and end date
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days =
      Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB || "omdb");
    const collection = db.collection("leaves");

    const leave = {
      employeeId,
      employeeName,
      leaveType,
      startDate,
      endDate,
      days,
      reason,
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const result = await collection.insertOne(leave);

    return NextResponse.json({
      success: true,
      data: { ...leave, _id: result.insertedId },
    });
  } catch (error) {
    console.error("Error creating leave:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create leave request" },
      { status: 500 },
    );
  }
}
