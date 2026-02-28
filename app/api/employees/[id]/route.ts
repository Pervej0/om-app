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

    // First try: Find by _id as string (for users where id is stored as string)
    user = await collection.findOne({ _id: id as any });

    // Second try: If not found, try to convert to ObjectId
    if (!user) {
      try {
        user = await collection.findOne({ _id: new ObjectId(id) });
      } catch (e) {
        // If ObjectId conversion fails, try finding by other fields
        user = await collection.findOne({ email: id });
      }
    }

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Employee not found" },
        { status: 404 },
      );
    }

    // Remove MongoDB internal fields and return all existing fields
    const { _id, ...userData } = user;

    // Transform for users collection to add firstName/lastName
    let transformedUser;
    if (collectionName === "users") {
      transformedUser = {
        id: _id.toString(),
        firstName: userData.name?.split(" ")[0] || "",
        lastName: userData.name?.split(" ").slice(1).join(" ") || "",
        ...userData, // Include all existing fields from the user document
      };
    } else {
      transformedUser = {
        id: _id.toString(),
        ...userData,
      };
    }

    return NextResponse.json({
      success: true,
      data: transformedUser,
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
    let collectionName = "employees";
    try {
      collection = db.collection("employees");
      await collection.countDocuments();
    } catch {
      collection = db.collection("users");
      collectionName = "users";
    }

    // Find the user first to get the existing document
    let existingUser;
    try {
      existingUser = await collection.findOne({ _id: id as any });
    } catch (e) {
      try {
        existingUser = await collection.findOne({ _id: new ObjectId(id) });
      } catch (e2) {
        existingUser = await collection.findOne({ email: id });
      }
    }

    if (!existingUser) {
      return NextResponse.json(
        { success: false, message: "Employee not found" },
        { status: 404 },
      );
    }

    // Build update object - only include fields that are provided
    const updateData: Record<string, any> = {
      updatedAt: new Date(),
    };

    // Handle name splitting for users collection
    if (body.firstName !== undefined || body.lastName !== undefined) {
      if (collectionName === "users") {
        const firstName =
          body.firstName ?? existingUser.name?.split(" ")[0] ?? "";
        const lastName =
          body.lastName ??
          existingUser.name?.split(" ").slice(1).join(" ") ??
          "";
        updateData.name = `${firstName} ${lastName}`.trim();
      }
    }

    // Add other fields to update
    if (body.email !== undefined) updateData.email = body.email;
    if (body.phone !== undefined) updateData.phone = body.phone;
    if (body.department !== undefined) updateData.department = body.department;
    if (body.position !== undefined) updateData.position = body.position;
    if (body.startDate !== undefined) updateData.startDate = body.startDate;
    if (body.salary !== undefined) updateData.salary = body.salary;
    if (body.status !== undefined) updateData.status = body.status;
    if (body.address !== undefined) updateData.address = body.address;
    if (body.emergencyContact !== undefined)
      updateData.emergencyContact = body.emergencyContact;

    // Update using the existing user's _id
    let result;
    try {
      result = await collection.findOneAndUpdate(
        { _id: existingUser._id },
        { $set: updateData },
        { returnDocument: "after" },
      );
    } catch (e) {
      return NextResponse.json(
        { success: false, message: "Failed to update employee" },
        { status: 500 },
      );
    }

    if (!result) {
      return NextResponse.json(
        { success: false, message: "Employee not found" },
        { status: 404 },
      );
    }

    // Remove MongoDB internal fields
    const { _id: newId, ...userData } = result;

    return NextResponse.json({
      success: true,
      data: {
        id: newId.toString(),
        ...userData,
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
      result = await collection.deleteOne({ _id: id as any });
    } catch {
      try {
        result = await collection.deleteOne({ _id: new ObjectId(id) });
      } catch {
        result = await collection.deleteOne({ email: id });
      }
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
