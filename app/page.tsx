"use client";

import { useState, useEffect } from "react";
import { Card, Row, Col, Statistic, List, Avatar, Spin, Tag } from "antd";
import {
  TeamOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import employeeService from "@/features/employee/employee.service";
import { Employee } from "@/features/employee/employee.types";

interface EmployeeStats {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  onLeaveEmployees: number;
}

export default function HomePage() {
  const [stats, setStats] = useState<EmployeeStats | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, employeesData] = await Promise.all([
          employeeService.getStats(),
          employeeService.getAll({}, 1, 5),
        ]);
        setStats(statsData);
        setEmployees(employeesData.data);
      } catch (error) {
        console.error("Error fetching data:", error);
        setStats({
          totalEmployees: 0,
          activeEmployees: 0,
          inactiveEmployees: 0,
          onLeaveEmployees: 0,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const statCards = [
    {
      title: "Total Employees",
      value: stats?.totalEmployees || 0,
      icon: <TeamOutlined style={{ fontSize: 24, color: "#1890ff" }} />,
    },
    {
      title: "Active Employees",
      value: stats?.activeEmployees || 0,
      icon: <CheckCircleOutlined style={{ fontSize: 24, color: "#52c41a" }} />,
    },
    {
      title: "On Leave",
      value: stats?.onLeaveEmployees || 0,
      icon: <ClockCircleOutlined style={{ fontSize: 24, color: "#faad14" }} />,
    },
    {
      title: "Inactive",
      value: stats?.inactiveEmployees || 0,
      icon: <CloseCircleOutlined style={{ fontSize: 24, color: "#ff4d4f" }} />,
    },
  ];

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "green";
      case "inactive":
        return "red";
      case "on_leave":
        return "orange";
      default:
        return "default";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "active":
        return "Active";
      case "inactive":
        return "Inactive";
      case "on_leave":
        return "On Leave";
      default:
        return status;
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

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: "bold", marginBottom: 24 }}>
        Dashboard
      </h1>

      <Row gutter={[16, 16]}>
        {statCards.map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Statistic
                  title={stat.title}
                  value={stat.value}
                  valueStyle={{ fontSize: 28 }}
                />
                {stat.icon}
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Card title="Recent Employees" style={{ marginTop: 24 }}>
        <List
          itemLayout="horizontal"
          dataSource={employees}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta
                avatar={
                  <Avatar style={{ backgroundColor: "#1890ff" }}>
                    {getInitials(item.firstName, item.lastName)}
                  </Avatar>
                }
                title={
                  <span>
                    {item.firstName} {item.lastName}
                    <Tag
                      color={getStatusColor(item.status)}
                      style={{ marginLeft: 8 }}
                    >
                      {getStatusLabel(item.status)}
                    </Tag>
                  </span>
                }
                description={`${item.position} - ${item.department}`}
              />
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
}
