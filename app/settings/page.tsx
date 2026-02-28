"use client";

import { useState, useEffect } from "react";
import {
  Form,
  Input,
  Button,
  Select,
  DatePicker,
  message,
  Card,
  Tabs,
  InputNumber,
} from "antd";
import {
  UserOutlined,
  LockOutlined,
  BellOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";

const { Option } = Select;
const { TextArea } = Input;

const departments = [
  "Engineering",
  "Marketing",
  "HR",
  "Finance",
  "Operations",
  "Sales",
  "Design",
  "Support",
  "General",
];

export default function SettingsPage() {
  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    setLoadingProfile(true);
    try {
      const response = await fetch(`/api/users/me`);
      const data = await response.json();

      if (data.success && data.data) {
        const userData = data.data;

        // Set form values directly
        form.setFieldsValue({
          firstName: userData.firstName || "",
          lastName: userData.lastName || "",
          email: userData.email || "",
          phone: userData.phone || "",
          department: userData.department || "General",
          position: userData.position || "",
          startDate: userData.startDate ? dayjs(userData.startDate) : null,
          salary: userData.salary || 0,
          status: userData.status || "active",
          address: userData.address || "",
          emergencyName: userData.emergencyContact?.name || "",
          emergencyPhone: userData.emergencyContact?.phone || "",
          emergencyRelationship: userData.emergencyContact?.relationship || "",
        });
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleProfileUpdate = async (values: any) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/users/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          phone: values.phone,
          department: values.department,
          position: values.position,
          startDate: values.startDate?.toISOString(),
          salary: values.salary,
          status: values.status,
          address: values.address,
          emergencyContact: {
            name: values.emergencyName,
            phone: values.emergencyPhone,
            relationship: values.emergencyRelationship,
          },
        }),
      });

      const data = await response.json();

      if (data.success) {
        message.success("Profile updated successfully!");
        fetchUserProfile();
      } else {
        message.error(data.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      message.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const items = [
    {
      key: "profile",
      label: (
        <>
          <UserOutlined /> Profile
        </>
      ),
      children: (
        <Card title="Profile Information">
          <Form form={form} layout="vertical" onFinish={handleProfileUpdate}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "16px",
              }}
            >
              <Form.Item
                name="firstName"
                label="First Name"
                rules={[{ required: true, message: "Please enter first name" }]}
              >
                <Input placeholder="Enter first name" />
              </Form.Item>

              <Form.Item
                name="lastName"
                label="Last Name"
                rules={[{ required: true, message: "Please enter last name" }]}
              >
                <Input placeholder="Enter last name" />
              </Form.Item>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "16px",
              }}
            >
              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { type: "email", message: "Please enter a valid email" },
                ]}
              >
                <Input placeholder="Enter email" />
              </Form.Item>

              <Form.Item name="phone" label="Phone">
                <Input placeholder="Enter phone number" />
              </Form.Item>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "16px",
              }}
            >
              <Form.Item name="department" label="Department">
                <Select placeholder="Select department">
                  {departments.map((dept) => (
                    <Option key={dept} value={dept}>
                      {dept}
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item name="position" label="Position">
                <Input placeholder="Enter position" />
              </Form.Item>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "16px",
              }}
            >
              <Form.Item name="startDate" label="Start Date">
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>

              <Form.Item name="salary" label="Salary">
                <InputNumber
                  style={{ width: "100%" }}
                  placeholder="Enter salary"
                  formatter={(value) =>
                    `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                  }
                  parser={(value) =>
                    value?.replace(/\$\s?|(,*)/g, "") as unknown as number
                  }
                />
              </Form.Item>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "16px",
              }}
            >
              <Form.Item name="status" label="Status">
                <Select placeholder="Select status">
                  <Option value="active">Active</Option>
                  <Option value="inactive">Inactive</Option>
                  <Option value="onLeave">On Leave</Option>
                </Select>
              </Form.Item>
            </div>

            <Form.Item name="address" label="Address">
              <TextArea rows={3} placeholder="Enter address" />
            </Form.Item>

            <Card
              size="small"
              title="Emergency Contact"
              style={{ marginBottom: 16 }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "16px",
                }}
              >
                <Form.Item name="emergencyName" label="Contact Name">
                  <Input placeholder="Emergency contact name" />
                </Form.Item>

                <Form.Item name="emergencyPhone" label="Contact Phone">
                  <Input placeholder="Emergency contact phone" />
                </Form.Item>

                <Form.Item name="emergencyRelationship" label="Relationship">
                  <Input placeholder="e.g., Spouse, Parent, Sibling" />
                </Form.Item>
              </div>
            </Card>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                icon={<SaveOutlined />}
              >
                Save Changes
              </Button>
            </Form.Item>
          </Form>
        </Card>
      ),
    },
    {
      key: "security",
      label: (
        <>
          <LockOutlined /> Security
        </>
      ),
      children: (
        <Card title="Security Settings">
          <Form layout="vertical">
            <Form.Item name="currentPassword" label="Current Password">
              <Input.Password placeholder="Enter current password" />
            </Form.Item>

            <Form.Item name="newPassword" label="New Password">
              <Input.Password placeholder="Enter new password" />
            </Form.Item>

            <Form.Item name="confirmPassword" label="Confirm New Password">
              <Input.Password placeholder="Confirm new password" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" icon={<LockOutlined />}>
                Update Password
              </Button>
            </Form.Item>
          </Form>
        </Card>
      ),
    },
    {
      key: "notifications",
      label: (
        <>
          <BellOutlined /> Notifications
        </>
      ),
      children: (
        <Card title="Notification Preferences">
          <div
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px",
                background: "#f5f5f5",
                borderRadius: "8px",
              }}
            >
              <div>
                <p style={{ margin: 0, fontWeight: 500 }}>
                  Email Notifications
                </p>
                <p style={{ margin: 0, fontSize: "12px", color: "#666" }}>
                  Receive email notifications for important updates
                </p>
              </div>
              <input type="checkbox" defaultChecked />
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px",
                background: "#f5f5f5",
                borderRadius: "8px",
              }}
            >
              <div>
                <p style={{ margin: 0, fontWeight: 500 }}>Leave Requests</p>
                <p style={{ margin: 0, fontSize: "12px", color: "#666" }}>
                  Get notified about leave request updates
                </p>
              </div>
              <input type="checkbox" defaultChecked />
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px",
                background: "#f5f5f5",
                borderRadius: "8px",
              }}
            >
              <div>
                <p style={{ margin: 0, fontWeight: 500 }}>Attendance Alerts</p>
                <p style={{ margin: 0, fontSize: "12px", color: "#666" }}>
                  Receive alerts for attendance issues
                </p>
              </div>
              <input type="checkbox" />
            </div>
          </div>
        </Card>
      ),
    },
  ];

  return (
    <div style={{ padding: "24px" }}>
      <h1
        style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "24px" }}
      >
        Settings
      </h1>

      <Tabs
        defaultActiveKey="profile"
        items={items}
        style={{ background: "#fff", padding: "24px", borderRadius: "8px" }}
      />
    </div>
  );
}
