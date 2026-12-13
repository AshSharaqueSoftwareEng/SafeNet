"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  Users,
  Wrench,
  FileText,
  BookOpen,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

interface MenuItemConfig {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string; size?: number }>;
  href: string;
}

interface OrgSidebarProps {
  organizationName?: string;
  organizationInitials?: string;
  appName?: string;
  appIcon?: string;
  logoUrl?: string;
  menuItems?: MenuItemConfig[];
  onLogout?: () => void;
}

const defaultMenuItems: MenuItemConfig[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/org/dashboard",
  },
  {
    id: "students",
    label: "Students",
    icon: Users,
    href: "/org/students",
  },
  {
    id: "supervisor",
    label: "Supervisor",
    icon: Wrench,
    href: "/org/supervisor",
  },
  {
    id: "quizzes",
    label: "Quizzes",
    icon: FileText,
    href: "/org/quizzes",
  },
  {
    id: "blogs",
    label: "Blogs",
    icon: BookOpen,
    href: "/org/blogs",
  },
];

export function OrgSidebar({
  organizationName = "ABC Company",
  organizationInitials = "ABC",
  appName = "SafeNet",
  logoUrl = "/logo.png",
  menuItems = defaultMenuItems,
  onLogout,
}: OrgSidebarProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(href + "/");
  };

  const handleLogoutClick = () => {
    setIsMobileOpen(false);
    onLogout?.();
  };

  const handleLogoError = () => {
    setLogoError(true);
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white border border-gray-200 rounded-lg shadow-md hover:bg-gray-50 transition-colors"
      >
        {isMobileOpen ? (
          <X className="w-5 h-5 text-gray-600" />
        ) : (
          <Menu className="w-5 h-5 text-gray-600" />
        )}
      </button>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-72 bg-white border-2 border-fuchsia-400 rounded-3xl flex flex-col z-40 transition-all duration-300 ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } overflow-hidden lg:m-4`}
        style={{ border: "3px solid hsl(var(--border-purple))" }}
      >
        {/* Logo Section - Top */}
        <div className="p-6 flex-shrink-0">
          <div className="flex justify-center mb-6">
            {logoUrl && !logoError ? (
              <div className="relative w-20 h-20 rounded-3xl shadow-lg overflow-hidden">
                <Image
                  src={logoUrl}
                  alt={appName}
                  fill
                  className="object-cover"
                  priority
                  onError={handleLogoError}
                />
              </div>
            ) : (
              <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-lg">
                <span className="text-white text-3xl font-bold">
                  {appName.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>
          <h2 className="text-center text-xl font-bold text-gray-900">
            {appName}
          </h2>
        </div>

        {/* Navigation Menu - Scrollable */}
        <nav className="flex-1 px-4 py-3 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setIsMobileOpen(false)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all text-sm font-medium ${
                  active
                    ? "bg-blue-100 text-blue-600 font-semibold"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Icon
                  className={`w-5 h-5 flex-shrink-0 ${
                    active ? "text-blue-600" : "text-gray-500"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Logout Button - Bottom */}
        <div className="p-4 border-t border-gray-200 flex-shrink-0">
          <Button
            onClick={handleLogoutClick}
            variant="ghost"
            size="default"
            className="w-full justify-start text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
          >
            <LogOut className="w-5 h-5 text-gray-700" />
            <span>Logout</span>
          </Button>
        </div>
      </aside>
    </>
  );
}

export default OrgSidebar;
