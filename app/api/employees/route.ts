import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search") || "";
    const department = searchParams.get("department") || "";
    const status = searchParams.get("status") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    const client = await clientPromise;
    const db = client.db("omdb");
    const employeesCollection = db.collection("users");

    // Build query
    const query: any = {};

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { position: { $regex: search, $options: "i" } },
      ];
    }

    if (department) {
      query.department = department;
    }

    if (status) {
      query.status = status;
    }

    // Get total count
    const total = await employeesCollection.countDocuments(query);

    // Get paginated results
    const employees = await employeesCollection
      .find(query)
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray();

    // Transform MongoDB documents to match Employee type
    const transformedEmployees = employees.map((emp: any) => ({
      id: emp._id.toString(),
      firstName: emp.firstName || "",
      lastName: emp.lastName || "",
      email: emp.email || "",
      phone: emp.phone || "",
      department: emp.department || "",
      position: emp.position || "",
      startDate: emp.startDate ? new Date(emp.startDate).toISOString() : "",
      salary: emp.salary || 0,
      status: emp.status || "active",
      avatar: emp.avatar,
      address: emp.address,
      emergencyContact: emp.emergencyContact,
      createdAt: emp.createdAt
        ? new Date(emp.createdAt).toISOString()
        : new Date().toISOString(),
      updatedAt: emp.updatedAt
        ? new Date(emp.updatedAt).toISOString()
        : new Date().toISOString(),
    }));

    return NextResponse.json({
      success: true,
      data: transformedEmployees,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Error fetching employees:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch employees" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const client = await clientPromise;
    const db = client.db("office_management");
    const employeesCollection = db.collection("employees");

    // Check if email already exists
    const existingEmployee = await employeesCollection.findOne({
      email: body.email,
    });

    if (existingEmployee) {
      return NextResponse.json(
        { success: false, message: "Email already exists" },
        { status: 400 },
      );
    }

    const newEmployee = {
      ...body,
      status: body.status || "active",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await employeesCollection.insertOne(newEmployee);

    return NextResponse.json({
      success: true,
      data: {
        id: result.insertedId.toString(),
        ...newEmployee,
      },
    });
  } catch (error) {
    console.error("Error creating employee:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create employee" },
      { status: 500 },
    );
  }
}
