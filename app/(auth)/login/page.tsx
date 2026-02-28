"use client";

import { useState } from "react";
import { Form, Input, Button, message, Typography } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import AuthBackground from "../components/auth-background";
import AuthCard from "../components/auth-card";

const { Title, Text, Paragraph } = Typography;

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: { email: string; password: string }) => {
    setLoading(true);
    try {
      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
        callbackUrl: "/",
      });

      if (result && !result.ok) {
        message.error("Invalid email or password");
      } else if (result?.ok) {
        message.success("Welcome back!");
        router.push("/");
        router.refresh();
      }
    } catch (error) {
      console.error("Login error:", error);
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
          <div className="w-16 h-16 sm:w-20 sm:h-24 mx-auto mb-4 sm:mb-5 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/40">
            <svg
              className="w-8 h-8 sm:w-9 sm:h-9 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>

          <Title
            level={1}
            className="!mb-1 sm:!mb-2 !text-slate-800 !font-extrabold !text-xl sm:!text-2xl"
          >
            Welcome
          </Title>
          <Paragraph className="!text-slate-500 !mb-0 !text-sm sm:!text-base">
            Sign in to your account to continue
          </Paragraph>
        </div>

        <Form name="login" onFinish={onFinish} layout="vertical" size="large">
          <Form.Item
            name="email"
            rules={[{ required: true, message: "Please enter your email" }]}
          >
            <Input
              prefix={<UserOutlined className="text-slate-400" />}
              placeholder="Email address"
              className="!h-12 sm:!h-14 !rounded-xl !border-2 !border-slate-200 !bg-slate-50 !text-sm sm:!text-base"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: "Please enter your password" }]}
          >
            <Input.Password
              prefix={<LockOutlined className="text-slate-400" />}
              placeholder="Password"
              className="!h-12 sm:!h-14 !rounded-xl !border-2 !border-slate-200 !bg-slate-50 !text-sm sm:!text-base"
            />
          </Form.Item>

          <div className="flex justify-between items-center mb-5 sm:mb-7">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="w-4 h-4 sm:w-5 sm:h-5 accent-indigo-500 cursor-pointer"
              />
              <Text className="!text-slate-500 !text-xs sm:!text-sm">
                Remember me
              </Text>
            </label>
            <a
              className="text-indigo-500 text-xs sm:text-sm font-medium cursor-pointer hover:text-indigo-600"
              onClick={() => message.info("Coming soon")}
            >
              Forgot password?
            </a>
          </div>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              className="!h-12 sm:!h-14 !rounded-xl !bg-gradient-to-r from-indigo-500 to-purple-500 !border-none !font-semibold !text-sm sm:!text-base shadow-lg shadow-indigo-500/40 hover:shadow-indigo-500/60 transition-all"
            >
              Sign In
            </Button>
          </Form.Item>
        </Form>

        <div className="text-center">
          <Text className="!text-slate-500 !text-sm sm:!text-base">
            Do not have an account?{" "}
            <a
              onClick={() => router.push("/register")}
              className="text-indigo-500 font-semibold cursor-pointer hover:text-indigo-600"
            >
              Create account
            </a>
          </Text>
        </div>
      </AuthCard>
    </AuthBackground>
  );
}
