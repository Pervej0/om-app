"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Input, Select, Button, Table, Tag, Space, message } from "antd";
import { SearchOutlined, PlusOutlined } from "@ant-design/icons";

const { Option } = Select;

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  status: "active" | "inactive" | "onLeave";
}

const departments = [
  "Engineering",
  "Marketing",
  "HR",
  "Finance",
  "Operations",
  "Sales",
  "Design",
  "Support",
];

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [searchText, setSearchText] = useState<string>("");
  const [departmentFilter, setDepartmentFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");

  const fetchEmployees = async (
    page: number = 1,
    pageSize: number = 10,
    search: string = "",
    department: string = "",
    status: string = "",
  ) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("page", page.toString());
      params.append("limit", pageSize.toString());
      if (search) params.append("search", search);
      if (department) params.append("department", department);
      if (status) params.append("status", status);

      const response = await fetch(`/api/employees?${params.toString()}`);
      const data = await response.json();
      console.log(data, "pp");
      if (data.success) {
        setEmployees(data.data);
        setPagination({
          current: data.page,
          pageSize: data.limit,
          total: data.total,
        });
      } else {
        message.error(data.message || "Failed to fetch employees");
      }
    } catch (error) {
      console.error("Error fetching employees:", error);
      message.error("Failed to fetch employees");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees(1, 10, searchText, departmentFilter, statusFilter);
  }, []);

  const handleSearch = () => {
    fetchEmployees(
      1,
      pagination.pageSize,
      searchText,
      departmentFilter,
      statusFilter,
    );
  };

  const handleDepartmentChange = (value: string) => {
    setDepartmentFilter(value);
    fetchEmployees(1, pagination.pageSize, searchText, value, statusFilter);
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    fetchEmployees(1, pagination.pageSize, searchText, departmentFilter, value);
  };

  const handleTableChange = (newPagination: any) => {
    fetchEmployees(
      newPagination.current,
      newPagination.pageSize,
      searchText,
      departmentFilter,
      statusFilter,
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "success";
      case "onLeave":
        return "warning";
      case "inactive":
        return "default";
      default:
        return "default";
    }
  };

  const columns = [
    {
      title: "Name",
      key: "name",
      render: (_: Record<string, unknown>, record: any) => (
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 flex items-center justify-center rounded-full bg-blue-100 text-blue-600 font-semibold">
            {record.firstName?.charAt(0)}
            {record.lastName?.charAt(0)}
          </div>
          <div className="flex flex-col">
            <span className="text-gray-800 font-medium">
              {record.firstName} {record.lastName}
            </span>
            <span className="text-xs text-gray-400">Full Name</span>
          </div>
        </div>
      ),
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Department",
      dataIndex: "department",
      key: "department",
    },
    {
      title: "Position",
      dataIndex: "role",
      key: "role",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Tag>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: any, record: Employee) => (
        <Link href={`/employees/${record.id}`}>
          <Button type="link">View</Button>
        </Link>
      ),
    },
  ];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Employees</h1>
        <Button type="primary" icon={<PlusOutlined />}>
          Add Employee
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <Space wrap size="middle">
          <Input
            placeholder="Search employees..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onPressEnter={handleSearch}
            style={{ width: 250 }}
          />
          <Button type="primary" onClick={handleSearch}>
            Search
          </Button>
          <Select
            placeholder="Department"
            allowClear
            value={departmentFilter || undefined}
            onChange={handleDepartmentChange}
            style={{ width: 150 }}
          >
            {departments.map((dept) => (
              <Option key={dept} value={dept}>
                {dept}
              </Option>
            ))}
          </Select>
          <Select
            placeholder="Status"
            allowClear
            value={statusFilter || undefined}
            onChange={handleStatusChange}
            style={{ width: 120 }}
          >
            <Option value="active">Active</Option>
            <Option value="inactive">Inactive</Option>
            <Option value="onLeave">On Leave</Option>
          </Select>
        </Space>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow">
        <Table
          columns={columns}
          dataSource={employees}
          rowKey="id"
          loading={loading}
          pagination={pagination}
          onChange={handleTableChange}
        />
      </div>
    </div>
  );
}
