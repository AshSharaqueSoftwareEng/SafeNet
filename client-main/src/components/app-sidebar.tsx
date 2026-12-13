"use client";

import * as React from "react";
import Link from "next/link";
import {
  IconDashboard,
} from "@tabler/icons-react";
import { BookMarked, BookOpen, Building2, CreditCard, Shield, Users } from "lucide-react";

import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const NAV_ITEMS = [
  {
    title: "Dashboard",
    url: "/admin/dashboard",
    icon: IconDashboard,
  },
  {
    title: "Organization",
    url: "/admin/organization",
    icon: Building2,
  },
  {
    title: "Students",
    url: "/admin/students",
    icon: Users,
  },
  {
    title: "Blogs",
    url: "#",
    icon: BookOpen,
    items: [
      {
        title: "My Blogs",
        url: "/admin/blogs/admin-blogs",
      },
      {
        title: "Manage Blogs",
        url: "/admin/blogs/manage-blogs",
      },
    ],
  },
  {
    title: "Knowledge Base",
    url: "/admin/knowledge-base",
    icon: BookMarked,
  },
  {
    title: "Subscription Plans",
    url: "/admin/subscription-plans",
    icon: CreditCard,
  },
];

type AdminUser = {
  name: string;
  email: string;
  avatar: string;
};

function useAdminUser(): AdminUser {
  const [user, setUser] = React.useState<AdminUser>({
    name: "Admin",
    email: "",
    avatar: "",
  });

  React.useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
    fetch(`${apiUrl}/api/user/me`, { credentials: "include" })
      .then((res) => res.json())
      .then((json) => {
        const data = json?.data;
        if (!data) return;
        const firstName: string = data.firstName ?? "";
        const lastName: string = data.lastName ?? "";
        const fullName = `${firstName} ${lastName}`.trim() || data.username || "Admin";
        setUser({
          name: fullName,
          email: data.email ?? data.username ?? "",
          avatar: data.avatar ?? "",
        });
      })
      .catch(() => {
        // silently fall back to default
      });
  }, []);

  return user;
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const user = useAdminUser();

  return (
    <Sidebar
      collapsible="icon"
      className="text-slate-200 **:data-[slot=sidebar-inner]:bg-slate-950 **:data-[slot=sidebar-inner]:border-slate-800/80"
      {...props}
    >
      <SidebarHeader className="border-b border-slate-800/80 bg-linear-to-r from-slate-950 via-slate-900/95 to-slate-900">
        <SidebarMenu>
          <SidebarMenuItem className="cursor-pointer flex items-center justify-center">
            <SidebarMenuButton
              asChild
              size="lg"
              className="h-auto min-h-12 py-2.5 text-slate-100 hover:bg-slate-800/70 hover:text-white"
            >
              <Link
                href="/admin/dashboard"
                className="flex min-w-0 w-full items-center gap-2.5 group-data-[collapsible=icon]:justify-center"
              >
                <Shield
                  className="size-6! shrink-0 text-purple-500 group-data-[collapsible=icon]:size-4"
                  aria-hidden
                />
                <span className="truncate text-xl font-bold leading-none bg-linear-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent group-data-[collapsible=icon]:hidden">
                  SafeNet
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="bg-slate-950/95">
        <NavMain items={NAV_ITEMS} />
      </SidebarContent>
      <SidebarFooter className="border-t border-slate-800/80 bg-slate-950">
        <NavUser
          user={user}
          classNameDropdownMenuContent="!border-slate-800/80 !bg-slate-950 text-slate-200"
          className="text-slate-200 hover:bg-slate-800/70 hover:text-white"
        />
      </SidebarFooter>
    </Sidebar>
  );
}
