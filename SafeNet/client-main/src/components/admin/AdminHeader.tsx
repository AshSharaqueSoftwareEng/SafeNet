"use client";

import React from "react";
import Link from "next/link";
import { SidebarTrigger } from "../ui/sidebar";
import { Separator } from "../ui/separator";
import { Button } from "../ui/button";
import { LogOut, LayoutDashboard, ShieldCheck } from "lucide-react";
import { logout } from "@/lib/logout";

const AdminHeader = () => {
  const handleLogout = () => logout();

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b border-slate-800/80 bg-linear-to-r from-slate-950 via-slate-900/95 to-slate-900 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-3 sm:px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1 text-slate-200 hover:bg-slate-800/70 hover:text-white" />
        <Separator
          orientation="vertical"
          className="mx-2 bg-slate-700 data-[orientation=vertical]:h-4"
        />
        <div className="flex min-w-0 items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-violet-300" />
          <h1 className="truncate text-sm font-medium text-slate-100 sm:text-base">
            SafeNet Administration
          </h1>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {/* <Button
            variant="ghost"
            asChild
            size="sm"
            className="hidden border border-transparent text-slate-200 hover:border-slate-700 hover:bg-slate-800/70 hover:text-white sm:flex"
          >
            <Link href="/" className="dark:text-foreground">
              <LayoutDashboard className="mr-1.5 h-4 w-4" />
              Main app
            </Link>
          </Button> */}
          <Button
            variant="ghost"
            size="sm"
            className="hidden border border-transparent text-rose-200 hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-100 sm:flex"
            type="button"
            onClick={handleLogout}
          >
            <LogOut className="mr-1.5 h-4 w-4" />
            Log out
          </Button>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
