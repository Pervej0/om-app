import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import clientPromise from "@/lib/mongodb";
import { authOptions } from "@/lib/auth";

// GET current user profile
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, message: "Not authenticated" },
        { status: 401 },
      );
    }

    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB || "omdb");

    // Find user by email
    const user = await db.collection("users").findOne({
      email: session.user.email,
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 },
      );
    }

    const { _id, password, ...userData } = user;

    return NextResponse.json({
      success: true,
      data: {
        id: _id.toString(),
        firstName: userData.name?.split(" ")[0] || "",
        lastName: userData.name?.split(" ").slice(1).join(" ") || "",
        ...userData,
      },
    });
  } catch (error) {
    console.error("Error fetching profile:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch profile" },
      { status: 500 },
    );
  }
}

// PATCH - Update current user profile
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, message: "Not authenticated" },
        { status: 401 },
      );
    }

    const body = await request.json();
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB || "omdb");

    // Build update object
    const updateData: Record<string, any> = {
      updatedAt: new Date(),
    };

    // Handle name
    if (body.firstName !== undefined || body.lastName !== undefined) {
      // Get existing user
      const existingUser = await db.collection("users").findOne({
        email: session.user.email,
      });

      if (existingUser) {
        const firstName =
          body.firstName ?? existingUser.name?.split(" ")[0] ?? "";
        const lastName =
          body.lastName ??
          existingUser.name?.split(" ").slice(1).join(" ") ??
          "";
        updateData.name = `${firstName} ${lastName}`.trim();
      }
    }

    // Add other fields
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

    // Update user by email
    const result = await db
      .collection("users")
      .findOneAndUpdate(
        { email: session.user.email },
        { $set: updateData },
        { returnDocument: "after" },
      );

    if (!result) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 },
      );
    }

    const { _id, password, ...userData } = result;

    return NextResponse.json({
      success: true,
      data: {
        id: _id.toString(),
        firstName: userData.name?.split(" ")[0] || "",
        lastName: userData.name?.split(" ").slice(1).join(" ") || "",
        ...userData,
      },
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update profile" },
      { status: 500 },
    );
  }
}
