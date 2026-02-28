import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB || "omdb");
    const collection = db.collection("leaves");

    let leave;
    try {
      leave = await collection.findOne({ _id: new ObjectId(id) });
    } catch {
      leave = await collection.findOne({ _id: id as any });
    }

    if (!leave) {
      return NextResponse.json(
        { success: false, message: "Leave request not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: leave,
    });
  } catch (error) {
    console.error("Error fetching leave:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch leave request" },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { leaveType, startDate, endDate, reason, status } = body;

    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB || "omdb");
    const collection = db.collection("leaves");

    // Calculate days if dates changed
    let days;
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      days =
        Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) +
        1;
    }

    const updateData: any = {
      updatedAt: new Date().toISOString(),
    };

    if (leaveType) updateData.leaveType = leaveType;
    if (startDate) updateData.startDate = startDate;
    if (endDate) updateData.endDate = endDate;
    if (days) updateData.days = days;
    if (reason) updateData.reason = reason;
    if (status) updateData.status = status;

    let result;
    try {
      result = await collection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: updateData },
        { returnDocument: "after" },
      );
    } catch {
      result = await collection.findOneAndUpdate(
        { _id: id as any },
        { $set: updateData },
        { returnDocument: "after" },
      );
    }

    if (!result) {
      return NextResponse.json(
        { success: false, message: "Leave request not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Error updating leave:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update leave request" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB || "omdb");
    const collection = db.collection("leaves");

    let result;
    try {
      result = await collection.deleteOne({ _id: new ObjectId(id) });
    } catch {
      result = await collection.deleteOne({ _id: id as any });
    }

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, message: "Leave request not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Leave request deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting leave:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete leave request" },
      { status: 500 },
    );
  }
}
