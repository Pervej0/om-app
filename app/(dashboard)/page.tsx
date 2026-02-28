"use client";

import { Card, Row, Col, Statistic, List, Avatar } from "antd";
import {
  TeamOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";

export default function DashboardPage() {
  const stats = [
    {
      title: "Total Employees",
      value: 150,
      icon: <TeamOutlined style={{ fontSize: 24, color: "#1890ff" }} />,
    },
    {
      title: "Present Today",
      value: 142,
      icon: <CheckCircleOutlined style={{ fontSize: 24, color: "#52c41a" }} />,
    },
    {
      title: "On Leave",
      value: 8,
      icon: <ClockCircleOutlined style={{ fontSize: 24, color: "#faad14" }} />,
    },
    {
      title: "Absent",
      value: 2,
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

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: "bold", marginBottom: 24 }}>
        Dashboard
      </h1>

      <Row gutter={[16, 16]}>
        {stats.map((stat, index) => (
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
