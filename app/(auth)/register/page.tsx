"use client";

import { useState } from "react";
import { Form, Input, Button, message, Typography, Select } from "antd";
import {
  UserOutlined,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  IdcardOutlined,
} from "@ant-design/icons";
import { useRouter } from "next/navigation";
import AuthBackground from "../components/auth-background";
import AuthCard from "../components/auth-card";

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: {
    name: string;
    email: string;
    phone: string;
    employeeId: string;
    password: string;
    confirmPassword: string;
    role: string;
  }) => {
    if (values.password !== values.confirmPassword) {
      message.error("Passwords do not match!");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          phone: values.phone,
          employeeId: values.employeeId,
          password: values.password,
          role: values.role,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        message.success("Account created successfully!");
        router.push("/login");
      } else {
        message.error(data.error || "Registration failed");
      }
    } catch (error) {
      console.error("Registration error:", error);
      message.error("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthBackground>
      <AuthCard>
        {/* Logo */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-5 rounded-2xl bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-pink-500/40">
            <svg
              className="w-8 h-8 sm:w-9 sm:h-9 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="8.5" cy="7" r="4" />
              <line x1="20" y1="8" x2="20" y2="14" />
              <line x1="23" y1="11" x2="17" y2="11" />
            </svg>
          </div>

          <Title
            level={1}
            className="!mb-1 sm:!mb-2 !text-slate-800 !font-extrabold !text-xl sm:!text-2xl"
          >
            Create Account
          </Title>
          <Paragraph className="!text-slate-500 !mb-0 !text-sm sm:!text-base">
            Join us and start managing your office
          </Paragraph>
        </div>

        <Form
          name="register"
          onFinish={onFinish}
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="name"
            rules={[{ required: true, message: "Please enter your full name" }]}
          >
            <Input
              prefix={<UserOutlined className="text-slate-400" />}
              placeholder="Full Name"
              className="!h-12 sm:!h-13 !rounded-xl !border-2 !border-slate-200 !bg-slate-50 !text-sm sm:!text-base"
            />
          </Form.Item>

          <Form.Item
            name="email"
            rules={[
              { required: true, message: "Please enter your email" },
              { type: "email", message: "Please enter a valid email" },
            ]}
          >
            <Input
              prefix={<MailOutlined className="text-slate-400" />}
              placeholder="Email address"
              className="!h-12 sm:!h-13 !rounded-xl !border-2 !border-slate-200 !bg-slate-50 !text-sm sm:!text-base"
            />
          </Form.Item>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <Form.Item
              name="phone"
              rules={[{ required: true, message: "Enter phone" }]}
            >
              <Input
                prefix={<PhoneOutlined className="text-slate-400" />}
                placeholder="Phone"
                className="!h-12 sm:!h-13 !rounded-xl !border-2 !border-slate-200 !bg-slate-50 !text-sm sm:!text-base"
              />
            </Form.Item>
            <Form.Item
              name="role"
              rules={[{ required: true, message: "Please select a role" }]}
              initialValue="employee"
            >
              <Select
                placeholder="Select Role"
                className="!h-12 sm:!h-13 !w-full [&_.ant-select-selector]:!rounded-xl [&_.ant-select-selector]:!border-2 [&_.ant-select-selector]:!border-slate-200"
              >
                <Option value="employee">Employee</Option>
                <Option value="admin">Admin</Option>
              </Select>
            </Form.Item>
          </div>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: "Please enter a password" },
              { min: 6, message: "Password must be at least 6 characters" },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined className="text-slate-400" />}
              placeholder="Password"
              className="!h-12 sm:!h-13 !rounded-xl !border-2 !border-slate-200 !bg-slate-50 !text-sm sm:!text-base"
            />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            rules={[
              { required: true, message: "Please confirm your password" },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined className="text-slate-400" />}
              placeholder="Confirm Password"
              className="!h-12 sm:!h-13 !rounded-xl !border-2 !border-slate-200 !bg-slate-50 !text-sm sm:!text-base"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              className="!h-12 sm:!h-14 !rounded-xl !bg-gradient-to-r from-pink-500 to-purple-500 !border-none !font-semibold !text-sm sm:!text-base shadow-lg shadow-pink-500/40 hover:shadow-pink-500/60 transition-all"
            >
              Create Account
            </Button>
          </Form.Item>
        </Form>

        <div className="text-center">
          <Text className="!text-slate-500 !text-sm sm:!text-base">
            Already have an account?{" "}
            <a
              onClick={() => router.push("/login")}
              className="text-purple-500 font-semibold cursor-pointer hover:text-purple-600"
            >
              Sign in
            </a>
          </Text>
        </div>
      </AuthCard>
    </AuthBackground>
  );
}
