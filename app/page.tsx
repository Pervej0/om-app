"use client";

import { useState, useEffect } from "react";
import { Card, Row, Col, Statistic, List, Avatar, Spin } from "antd";
import {
  TeamOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import employeeService from "@/features/employee/employee.service";

interface EmployeeStats {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  onLeaveEmployees: number;
}

export default function HomePage() {
  const [stats, setStats] = useState<EmployeeStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await employeeService.getStats();
        setStats(data);
      } catch (error) {
        console.error("Error fetching stats:", error);
        // Use default values if API fails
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

    fetchStats();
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

  const recentActivity = [
    {
      name: "John Doe",
      action: "checked in",
      time: "Today at 9:00 AM",
      initials: "JD",
    },
    {
      name: "Sarah Martin",
      action: "checked in",
      time: "Today at 8:55 AM",
      initials: "SM",
    },
    {
      name: "Alice Kim",
      action: "requested leave",
      time: "Yesterday",
      initials: "AK",
    },
    {
      name: "Mike Johnson",
      action: "checked in",
      time: "Today at 9:15 AM",
      initials: "MJ",
    },
  ];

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

      <Card title="Recent Activity" style={{ marginTop: 24 }}>
        <List
          itemLayout="horizontal"
          dataSource={recentActivity}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta
                avatar={
                  <Avatar style={{ backgroundColor: "#1890ff" }}>
                    {item.initials}
                  </Avatar>
                }
                title={item.name}
                description={`${item.action} - ${item.time}`}
              />
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
}
