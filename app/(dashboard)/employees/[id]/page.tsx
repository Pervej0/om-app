import Link from "next/link";
import { notFound } from "next/navigation";

interface EmployeeDetailPageProps {
  params: {
    id: string;
  };
}

export default function EmployeeDetailPage({
  params,
}: EmployeeDetailPageProps) {
  // In a real app, fetch employee by ID from API
  const employee = {
    id: params.id,
    firstName: "John",
    lastName: "Doe",
    email: "john@example.com",
    phone: "+1 234 567 8900",
    department: "Engineering",
    position: "Senior Developer",
    startDate: "2022-01-15",
    salary: 85000,
    status: "active",
    address: "123 Main St, New York, NY 10001",
    emergencyContact: {
      name: "Jane Doe",
      phone: "+1 234 567 8901",
      relationship: "Spouse",
    },
  };

  if (!employee) {
    notFound();
  }

  return (
    <div>
      <div className="mb-6">
        <Link
          href="/employees"
          className="text-blue-600 hover:text-blue-900 flex items-center"
        >
          <svg
            className="w-4 h-4 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Employees
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center">
            <div className="h-20 w-20 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-2xl font-semibold">
              {employee.firstName[0]}
              {employee.lastName[0]}
            </div>
            <div className="ml-6">
              <h1 className="text-2xl font-bold text-gray-900">
                {employee.firstName} {employee.lastName}
              </h1>
              <p className="text-gray-600">{employee.position}</p>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mt-2">
                {employee.status}
              </span>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Personal Information
              </h2>
              <dl className="space-y-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Email</dt>
                  <dd className="text-sm text-gray-900">{employee.email}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Phone</dt>
                  <dd className="text-sm text-gray-900">{employee.phone}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Address</dt>
                  <dd className="text-sm text-gray-900">{employee.address}</dd>
                </div>
              </dl>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Work Information
              </h2>
              <dl className="space-y-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Department
                  </dt>
                  <dd className="text-sm text-gray-900">
                    {employee.department}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Position
                  </dt>
                  <dd className="text-sm text-gray-900">{employee.position}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Start Date
                  </dt>
                  <dd className="text-sm text-gray-900">
                    {employee.startDate}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Salary</dt>
                  <dd className="text-sm text-gray-900">
                    ${employee.salary.toLocaleString()}
                  </dd>
                </div>
              </dl>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Emergency Contact
              </h2>
              <dl className="space-y-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Name</dt>
                  <dd className="text-sm text-gray-900">
                    {employee.emergencyContact?.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Phone</dt>
                  <dd className="text-sm text-gray-900">
                    {employee.emergencyContact?.phone}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">
                    Relationship
                  </dt>
                  <dd className="text-sm text-gray-900">
                    {employee.emergencyContact?.relationship}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
