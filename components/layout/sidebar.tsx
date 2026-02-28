"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Menu } from "antd";
import {
  DashboardOutlined,
  TeamOutlined,
  FieldTimeOutlined,
  CalendarOutlined,
  FileTextOutlined,
  SettingOutlined,
} from "@ant-design/icons";

const menuItemsBase = [
  {
    label: "Dashboard",
    href: "/",
    icon: <DashboardOutlined />,
    roles: ["superadmin", "admin", "employee"],
  },
  {
    label: "My Colleagues",
    href: "/employees",
    icon: <TeamOutlined />,
    roles: ["superadmin", "admin"],
  },
  {
    label: "Attendance",
    href: "/attendance",
    icon: <FieldTimeOutlined />,
    roles: ["superadmin", "admin", "employee"],
  },
  {
    label: "Leave",
    href: "/leave",
    icon: <FileTextOutlined />,
    roles: ["superadmin", "admin", "employee"],
  },
  {
    label: "Leave Management",
    href: "/leave/requests",
    icon: <CalendarOutlined />,
    roles: ["superadmin"],
  },
  {
    label: "Settings",
    href: "/settings",
    icon: <SettingOutlined />,
    roles: ["superadmin", "admin", "employee"],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const userRole = user?.role || "employee";
  // Filter menu items based on role
  const filteredItems = menuItemsBase.filter((item) => {
    const role = (user?.role || "employee").toLowerCase();
    return item.roles.map((r) => r.toLowerCase()).includes(role);
  });

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <aside className="w-64 bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 flex flex-col shadow-2xl">
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/40">
            <svg
              className="w-6 h-6 text-white"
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
          <h2 className="text-xl font-bold text-white">Office Manager</h2>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <Menu
          mode="inline"
          selectedKeys={[pathname]}
          style={{
            border: "none",
            background: "transparent",
            color: "white",
          }}
          className="bg-transparent"
          items={filteredItems.map((item) => ({
            key: item.href,
            icon: <span className="text-white/70">{item.icon}</span>,
            label: (
              <Link
                href={item.href}
                className="text-white/80 hover:!text-white hover:!bg-white/10 rounded-lg transition-all"
              >
                {item.label}
              </Link>
            ),
            style: {
              borderRadius: "12px",
              marginBottom: "4px",
            },
          }))}
        />
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-semibold shadow-lg">
            {user?.name ? getInitials(user.name) : "AD"}
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-white">
              {user?.name || "User"}
            </p>
            <p className="text-xs text-white/60 capitalize">
              {user?.role || "employee"}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
