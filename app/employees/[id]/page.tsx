"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Card, Descriptions, Avatar, Tag, Button, Spin, message } from "antd";
import {
  UserOutlined,
  ArrowLeftOutlined,
  EditOutlined,
} from "@ant-design/icons";

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  startDate: string;
  salary: number;
  status: string;
  address: string;
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
}

export default function EmployeeDetailPage() {
  const params = useParams();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchEmployee();
    }
  }, [params.id]);

  const fetchEmployee = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/employees/${params.id}`);
      const data = await response.json();

      if (data.success) {
        setEmployee(data.data);
      } else {
        message.error(data.message || "Failed to fetch employee");
      }
    } catch (error) {
      console.error("Error fetching employee:", error);
      message.error("Failed to fetch employee");
    } finally {
      setLoading(false);
    }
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

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "400px",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  if (!employee) {
    return (
      <div>
        <Link href="/employees">
          <Button icon={<ArrowLeftOutlined />}>Back to Employees</Button>
        </Link>
        <div style={{ textAlign: "center", marginTop: "100px" }}>
          <p>Employee not found</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <Link
          href="/employees"
          className="text-blue-600 hover:text-blue-900 flex items-center"
        >
          <ArrowLeftOutlined style={{ marginRight: 8 }} />
          Back to Employees
        </Link>
      </div>

      <Card>
        <div
          style={{ display: "flex", alignItems: "center", marginBottom: 24 }}
        >
          <Avatar
            size={80}
            style={{ backgroundColor: "#1890ff" }}
            icon={<UserOutlined />}
          >
            {employee.firstName?.charAt(0)}
            {employee.lastName?.charAt(0)}
          </Avatar>
          <div style={{ marginLeft: 24 }}>
            <h1 style={{ fontSize: 24, fontWeight: "bold", margin: 0 }}>
              {employee.firstName} {employee.lastName}
            </h1>
            <p style={{ color: "#666", margin: "4px 0" }}>
              {employee.position}
            </p>
            <Tag color={getStatusColor(employee.status)}>
              {employee.status?.charAt(0).toUpperCase() +
                employee.status?.slice(1)}
            </Tag>
          </div>
        </div>

        <Descriptions bordered column={{ xs: 1, sm: 2, md: 2 }}>
          <Descriptions.Item label="Email" span={1}>
            {employee.email || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="Phone" span={1}>
            {employee.phone || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="Department" span={1}>
            {employee.department || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="Position" span={1}>
            {employee.position || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="Start Date" span={1}>
            {employee.startDate
              ? new Date(employee.startDate).toLocaleDateString()
              : "-"}
          </Descriptions.Item>
          <Descriptions.Item label="Salary" span={1}>
            {employee.salary ? `$${employee.salary.toLocaleString()}` : "-"}
          </Descriptions.Item>
          <Descriptions.Item label="Address" span={2}>
            {employee.address || "-"}
          </Descriptions.Item>
        </Descriptions>

        <div style={{ marginTop: 24 }}>
          <h3 style={{ marginBottom: 16 }}>Emergency Contact</h3>
          <Descriptions bordered column={{ xs: 1, sm: 2, md: 3 }}>
            <Descriptions.Item label="Name" span={1}>
              {employee.emergencyContact?.name || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Phone" span={1}>
              {employee.emergencyContact?.phone || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Relationship" span={1}>
              {employee.emergencyContact?.relationship || "-"}
            </Descriptions.Item>
          </Descriptions>
        </div>
      </Card>
    </div>
  );
}
