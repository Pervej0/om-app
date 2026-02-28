"use client";

import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import DashboardLayout from "@/app/dashboard-layout";
import AuthLayout from "@/app/(auth)/layout";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const pathname = usePathname();

  // Check if we're on an auth page
  const isAuthPage = pathname === "/login" || pathname === "/register";

  // If still loading, show nothing or a loading spinner
  if (status === "loading") {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        Loading...
      </div>
    );
  }

  // If on auth pages, show auth layout without sidebar/header
  if (isAuthPage) {
    return <AuthLayout>{children}</AuthLayout>;
  }

  // If not authenticated and not on auth page, redirect to login would happen in middleware
  // But for now, show auth layout
  if (!session && !isAuthPage) {
    return <AuthLayout>{children}</AuthLayout>;
  }

  // For authenticated users on non-auth pages, show dashboard layout
  return <DashboardLayout>{children}</DashboardLayout>;
}
