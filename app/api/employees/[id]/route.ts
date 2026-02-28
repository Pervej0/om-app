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
    const db = client.db("office_management");
    const employeesCollection = db.collection("employees");

    let employee;
    try {
      employee = await employeesCollection.findOne({ _id: new ObjectId(id) });
    } catch {
      // If id is not a valid ObjectId, try to find by string id
      employee = await employeesCollection.findOne({ id });
    }

    if (!employee) {
      return NextResponse.json(
        { success: false, message: "Employee not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: employee._id.toString(),
        firstName: employee.firstName || "",
        lastName: employee.lastName || "",
        email: employee.email || "",
        phone: employee.phone || "",
        department: employee.department || "",
        position: employee.position || "",
        startDate: employee.startDate
          ? new Date(employee.startDate).toISOString()
          : "",
        salary: employee.salary || 0,
        status: employee.status || "active",
        avatar: employee.avatar,
        address: employee.address,
        emergencyContact: employee.emergencyContact,
        createdAt: employee.createdAt
          ? new Date(employee.createdAt).toISOString()
          : new Date().toISOString(),
        updatedAt: employee.updatedAt
          ? new Date(employee.updatedAt).toISOString()
          : new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Error fetching employee:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch employee" },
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
    const client = await clientPromise;
    const db = client.db("office_management");
    const employeesCollection = db.collection("employees");

    const updateData = {
      ...body,
      updatedAt: new Date(),
    };

    let result;
    try {
      result = await employeesCollection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: updateData },
        { returnDocument: "after" },
      );
    } catch {
      result = await employeesCollection.findOneAndUpdate(
        { id },
        { $set: updateData },
        { returnDocument: "after" },
      );
    }

    if (!result) {
      return NextResponse.json(
        { success: false, message: "Employee not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: result._id.toString(),
        ...result,
      },
    });
  } catch (error) {
    console.error("Error updating employee:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update employee" },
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
    const db = client.db("office_management");
    const employeesCollection = db.collection("employees");

    let result;
    try {
      result = await employeesCollection.deleteOne({ _id: new ObjectId(id) });
    } catch {
      result = await employeesCollection.deleteOne({ id });
    }

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, message: "Employee not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Employee deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting employee:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete employee" },
      { status: 500 },
    );
  }
}
