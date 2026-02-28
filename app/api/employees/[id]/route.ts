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

    // Try employees collection first, fallback to users collection
    let collection;
    let collectionName = "employees";
    try {
      collection = db.collection("employees");
      await collection.countDocuments();
    } catch {
      collection = db.collection("users");
      collectionName = "users";
    }

    let user;
    try {
      user = await collection.findOne({ _id: new ObjectId(id) });
    } catch {
      // If id is not a valid ObjectId, try to find by string id
      user = await collection.findOne({ id });
    }

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Employee not found" },
        { status: 404 },
      );
    }

    let transformedEmployee;
    if (collectionName === "users") {
      transformedEmployee = {
        id: user._id.toString(),
        firstName: user.name?.split(" ")[0] || "",
        lastName: user.name?.split(" ").slice(1).join(" ") || "",
        email: user.email || "",
        phone: user.phone || "",
        department: user.department || "General",
        position: user.position || user.role || "Employee",
        startDate: user.createdAt ? new Date(user.createdAt).toISOString() : "",
        salary: user.salary || 0,
        status: user.status || "active",
        avatar: user.avatar,
        address: user.address,
        emergencyContact: user.emergencyContact,
        role: user.role,
        createdAt: user.createdAt
          ? new Date(user.createdAt).toISOString()
          : new Date().toISOString(),
        updatedAt: user.updatedAt
          ? new Date(user.updatedAt).toISOString()
          : new Date().toISOString(),
      };
    } else {
      transformedEmployee = {
        id: user._id.toString(),
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
        department: user.department || "",
        position: user.position || "",
        startDate: user.startDate ? new Date(user.startDate).toISOString() : "",
        salary: user.salary || 0,
        status: user.status || "active",
        avatar: user.avatar,
        address: user.address,
        emergencyContact: user.emergencyContact,
        createdAt: user.createdAt
          ? new Date(user.createdAt).toISOString()
          : new Date().toISOString(),
        updatedAt: user.updatedAt
          ? new Date(user.updatedAt).toISOString()
          : new Date().toISOString(),
      };
    }

    return NextResponse.json({
      success: true,
      data: transformedEmployee,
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
    const db = client.db(process.env.MONGODB_DB || "omdb");

    // Try employees collection first, fallback to users collection
    let collection;
    try {
      collection = db.collection("employees");
      await collection.countDocuments();
    } catch {
      collection = db.collection("users");
    }

    const updateData = {
      ...body,
      updatedAt: new Date(),
    };

    let result;
    try {
      result = await collection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: updateData },
        { returnDocument: "after" },
      );
    } catch {
      result = await collection.findOneAndUpdate(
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
    const db = client.db(process.env.MONGODB_DB || "omdb");

    // Try employees collection first, fallback to users collection
    let collection;
    try {
      collection = db.collection("employees");
      await collection.countDocuments();
    } catch {
      collection = db.collection("users");
    }

    let result;
    try {
      result = await collection.deleteOne({ _id: new ObjectId(id) });
    } catch {
      result = await collection.deleteOne({ id });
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
