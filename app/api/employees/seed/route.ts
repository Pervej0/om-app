import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

const sampleEmployees = [
  {
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@example.com",
    phone: "+1 234 567 8901",
    department: "Engineering",
    position: "Senior Developer",
    startDate: "2023-01-15",
    salary: 85000,
    status: "active",
    address: "123 Main St, New York, NY",
    emergencyContact: {
      name: "Jane Doe",
      phone: "+1 234 567 8902",
      relationship: "Spouse",
    },
  },
  {
    firstName: "Sarah",
    lastName: "Martin",
    email: "sarah.martin@example.com",
    phone: "+1 234 567 8903",
    department: "Marketing",
    position: "Marketing Manager",
    startDate: "2022-06-01",
    salary: 75000,
    status: "active",
    address: "456 Oak Ave, Los Angeles, CA",
    emergencyContact: {
      name: "Tom Martin",
      phone: "+1 234 567 8904",
      relationship: "Brother",
    },
  },
  {
    firstName: "Alice",
    lastName: "Kim",
    email: "alice.kim@example.com",
    phone: "+1 234 567 8905",
    department: "HR",
    position: "HR Specialist",
    startDate: "2023-03-20",
    salary: 65000,
    status: "onLeave",
    address: "789 Pine Rd, Chicago, IL",
    emergencyContact: {
      name: "Bob Kim",
      phone: "+1 234 567 8906",
      relationship: "Father",
    },
  },
  {
    firstName: "Mike",
    lastName: "Johnson",
    email: "mike.johnson@example.com",
    phone: "+1 234 567 8907",
    department: "Engineering",
    position: "Tech Lead",
    startDate: "2021-09-10",
    salary: 95000,
    status: "active",
    address: "321 Elm St, Seattle, WA",
    emergencyContact: {
      name: "Lisa Johnson",
      phone: "+1 234 567 8908",
      relationship: "Spouse",
    },
  },
  {
    firstName: "Emily",
    lastName: "Brown",
    email: "emily.brown@example.com",
    phone: "+1 234 567 8909",
    department: "Finance",
    position: "Accountant",
    startDate: "2022-11-05",
    salary: 60000,
    status: "inactive",
    address: "654 Maple Dr, Boston, MA",
    emergencyContact: {
      name: "David Brown",
      phone: "+1 234 567 8910",
      relationship: "Father",
    },
  },
  {
    firstName: "David",
    lastName: "Wilson",
    email: "david.wilson@example.com",
    phone: "+1 234 567 8911",
    department: "Sales",
    position: "Sales Executive",
    startDate: "2023-02-14",
    salary: 55000,
    status: "active",
    address: "987 Cedar Ln, Austin, TX",
    emergencyContact: {
      name: "Mary Wilson",
      phone: "+1 234 567 8912",
      relationship: "Mother",
    },
  },
  {
    firstName: "Jennifer",
    lastName: "Lee",
    email: "jennifer.lee@example.com",
    phone: "+1 234 567 8913",
    department: "Design",
    position: "UI/UX Designer",
    startDate: "2023-04-01",
    salary: 70000,
    status: "active",
    address: "147 Birch St, San Francisco, CA",
    emergencyContact: {
      name: "Kevin Lee",
      phone: "+1 234 567 8914",
      relationship: "Brother",
    },
  },
  {
    firstName: "Robert",
    lastName: "Taylor",
    email: "robert.taylor@example.com",
    phone: "+1 234 567 8915",
    department: "Operations",
    position: "Operations Manager",
    startDate: "2021-07-20",
    salary: 80000,
    status: "active",
    address: "258 Walnut Ave, Denver, CO",
    emergencyContact: {
      name: "Susan Taylor",
      phone: "+1 234 567 8916",
      relationship: "Spouse",
    },
  },
];

export async function POST() {
  try {
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB || "omdb");
    const employeesCollection = db.collection("employees");

    // Check if we already have employees
    const existingCount = await employeesCollection.countDocuments();
    if (existingCount > 0) {
      return NextResponse.json({
        success: true,
        message: `Database already has ${existingCount} employees. Use DELETE to clear first.`,
        count: existingCount,
      });
    }

    // Insert sample employees
    const employeesWithDates = sampleEmployees.map((emp) => ({
      ...emp,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    const result = await employeesCollection.insertMany(employeesWithDates);

    return NextResponse.json({
      success: true,
      message: `Successfully seeded ${result.insertedCount} employees`,
      count: result.insertedCount,
    });
  } catch (error) {
    console.error("Error seeding employees:", error);
    return NextResponse.json(
      { success: false, message: "Failed to seed employees" },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  try {
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB || "omdb");
    const employeesCollection = db.collection("employees");

    const result = await employeesCollection.deleteMany({});

    return NextResponse.json({
      success: true,
      message: `Successfully deleted ${result.deletedCount} employees`,
      count: result.deletedCount,
    });
  } catch (error) {
    console.error("Error clearing employees:", error);
    return NextResponse.json(
      { success: false, message: "Failed to clear employees" },
      { status: 500 },
    );
  }
}
