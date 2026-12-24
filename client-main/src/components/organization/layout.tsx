"use client";

import React from "react";
import { OrgSidebar } from "@/components/organization/sidebar";

interface MenuItemConfig {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}

interface OrgLayoutProps {
  children: React.ReactNode;
  organizationName?: string;
  organizationInitials?: string;
  appName?: string;
  appIcon?: string;
  menuItems?: MenuItemConfig[];
  onLogout?: () => void;
}

export function OrgLayout({
  children,
  organizationName = "ABC Company",
  organizationInitials = "ABC",
  appName = "Safe Net",
  menuItems,
  onLogout,
}: OrgLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <OrgSidebar
        organizationName={organizationName}
        organizationInitials={organizationInitials}
        appName={appName}
        menuItems={menuItems}
        onLogout={onLogout}
      />

      {/* Main Content */}
      <main className="flex-1 w-full">
        <div className="p-4 sm:p-6 lg:p-8 mt-14 md:mt-0">{children}</div>
      </main>
    </div>
  );
}

export default OrgLayout;
