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
    label: "Employees",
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
    label: "Leave Requests",
    href: "/leave",
    icon: <FileTextOutlined />,
    roles: ["superadmin", "admin"],
  },
  {
    label: "Leave Management",
    href: "/leave/my",
    icon: <CalendarOutlined />,
    roles: ["superadmin", "admin", "employee"],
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
  const filteredItems = menuItemsBase.filter((item) =>
    item.roles.includes(userRole as string),
  );

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-blue-600">Office Manager</h2>
      </div>

      <nav className="flex-1 p-4 overflow-y-auto">
        <Menu
          mode="inline"
          selectedKeys={[pathname]}
          style={{ border: "none" }}
          items={filteredItems.map((item) => ({
            key: item.href,
            icon: item.icon,
            label: <Link href={item.href}>{item.label}</Link>,
          }))}
        />
      </nav>

      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
            {user?.name ? getInitials(user.name) : "AD"}
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900">
              {user?.name || "User"}
            </p>
            <p className="text-xs text-gray-500 capitalize">
              {user?.role || "employee"}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
