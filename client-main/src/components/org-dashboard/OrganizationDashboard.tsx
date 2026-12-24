"use client";
import React, { useState, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import {
  Search,
  Eye,
  Edit,
  Trash2,
  Building2,
  Menu,
  X,
  Plus,
  Mail,
  Phone,
  Calendar,
  Loader2,
  BookOpen,
  Brain,
  Shield,
  Bell,
  AlertCircle,
  Activity,
  BarChart3,
  Users,
  FileText,
  Sun,
  Moon,
  Lock,
  Zap,
  UserCheck,
  Home,
  ChevronRight,
  TrendingUp,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";
import { Organization } from "../../types/index";
import { organizationService } from "../../services/organizationService";
import api from "../../lib/api";
import BillingView from "./BillingView";
import ProfileDashboard from "./ProfileDashboard";

const BlogDashboard = dynamic(() => import("./BlogDashboard"), {
  loading: () => <ViewLoader />,
});
const TipsDashboard = dynamic(() => import("./TipDashboard"), {
  loading: () => <ViewLoader />,
});
const QuizDashboard = dynamic(() => import("./QuizDashboard"), {
  loading: () => <ViewLoader />,
});
const StudentsDashboard = dynamic(() => import("./StudentsDashboard"), {
  loading: () => <ViewLoader />,
});
const AnalyticsDashboard = dynamic(() => import("./AnalyticsDashboard"), {
  loading: () => <ViewLoader />,
});
const ReportsDashboard = dynamic(() => import("./ReportsDashboard"), {
  loading: () => <ViewLoader />,
});
const ActivityDashboard = dynamic(() => import("./ActivityDashboard"), {
  loading: () => <ViewLoader />,
});
const SupervisorsDashboard = dynamic(() => import("./Supervisorsdashboard"), {
  loading: () => <ViewLoader />,
});

function ViewLoader() {
  return (
    <div className="flex-1 flex items-center justify-center">
      <Loader2 className="w-6 h-6 animate-spin text-violet-400" />
    </div>
  );
}

type ActiveView =
  | "home"
  | "org"
  | "blog"
  | "quiz"
  | "tips"
  | "students"
  | "analytics"
  | "reports"
  | "activity"
  | "billing"
  | "supervisors";

interface SubscriptionAccess {
  plan: "free" | "pro";
  status: "active" | "canceling" | "cancelled";
  hasAnalytics: boolean;
  hasReports: boolean;
  expiresAt: string | null;
}

const NAV_ITEMS = [
  { key: "home" as ActiveView, label: "Overview", icon: Home },
  { key: "blog" as ActiveView, label: "Blogs", icon: BookOpen },
  { key: "quiz" as ActiveView, label: "Quizzes", icon: Brain },
  { key: "tips" as ActiveView, label: "Security Tips", icon: Shield },
  { key: "students" as ActiveView, label: "Students", icon: Users },
  { key: "supervisors" as ActiveView, label: "Supervisors", icon: UserCheck },
  { key: "activity" as ActiveView, label: "Threat Activity", icon: Activity },
  { key: "analytics" as ActiveView, label: "Analytics", icon: BarChart3 },
  { key: "reports" as ActiveView, label: "Reports", icon: FileText },
  { key: "billing" as ActiveView, label: "Billing", icon: Zap },
] as const;

type NavItem = (typeof NAV_ITEMS)[number];

function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function LockedFeatureView({
  label,
  onUpgrade,
}: {
  label: string;
  onUpgrade: () => void;
}) {
  return (
    <main className="flex-1 flex items-center justify-center">
      <div className="text-center space-y-4 p-8 max-w-sm">
        <div className="w-16 h-16 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto">
          <Lock className="w-8 h-8 text-violet-400" />
        </div>
        <h2 className="text-xl font-bold text-white">
          {label} is a Pro Feature
        </h2>
        <p className="text-sm text-white/40">
          Upgrade to Pro to unlock {label} and get full visibility into your
          organization.
        </p>
        <button
          onClick={onUpgrade}
          className="flex items-center gap-2 mx-auto bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-all"
        >
          <Zap className="w-4 h-4" /> Upgrade to Pro
        </button>
      </div>
    </main>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
interface SidebarProps {
  activeView: ActiveView;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  onNavigate: (view: ActiveView) => void;
  navItems: readonly NavItem[];
  subscription: SubscriptionAccess | null;
  orgId: string;
}

function Sidebar({
  activeView,
  sidebarOpen,
  setSidebarOpen,
  onNavigate,
  navItems,
  subscription,
  orgId,
}: SidebarProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const isLocked = (key: ActiveView) => {
    if (key === "analytics") return !subscription?.hasAnalytics;
    if (key === "reports") return !subscription?.hasReports;
    return false;
  };

  return (
    <aside
      className={`
        fixed lg:static inset-y-0 left-0 z-50 w-64 flex flex-col shrink-0
        bg-white dark:bg-[#0d0523] border-r border-slate-200 dark:border-white/6
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-200 dark:border-white/6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-lg shadow-violet-900/30">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className="text-[15px] font-bold tracking-tight text-violet-700 dark:text-violet-200">
            SafeNet
          </span>
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden w-7 h-7 flex items-center justify-center text-slate-400 dark:text-white/40 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-all"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Plan badge */}
      {subscription && (
        <div className="px-4 pt-3">
          <div
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] font-semibold border ${
              subscription.plan === "pro"
                ? "bg-violet-500/15 border-violet-500/30 text-violet-300"
                : "bg-white/5 border-white/10 text-white/40"
            }`}
          >
            {subscription.plan === "pro" ? (
              <Zap className="w-3 h-3 text-violet-400" />
            ) : (
              <Shield className="w-3 h-3 text-white/30" />
            )}
            {subscription.plan === "pro" ? "Pro Plan" : "Free Plan"}
            {subscription.plan === "free" && (
              <button
                onClick={() => onNavigate("billing")}
                className="ml-auto text-[10px] text-violet-400 hover:text-violet-300 underline"
              >
                Upgrade
              </button>
            )}
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto mt-1">
        <p className="px-3 pt-3 pb-2 text-[9px] font-bold tracking-[0.15em] uppercase text-slate-400 dark:text-white/25">
          Main Menu
        </p>

        {navItems.map(({ key, label, icon: Icon }) => {
          const active = activeView === key;
          const locked = isLocked(key);

          if (locked) {
            return (
              <button
                key={key}
                onClick={() => onNavigate("billing")}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-slate-400/40 dark:text-white/20 cursor-pointer hover:bg-slate-100/50 dark:hover:bg-white/5 transition-all duration-150 group"
                title={`Upgrade to Pro to unlock ${label}`}
              >
                <span className="w-7 h-7 rounded-lg bg-slate-100/50 dark:bg-white/3 flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5 text-slate-300 dark:text-white/15" />
                </span>
                <span className="flex-1 text-left">{label}</span>
                <span className="flex items-center gap-1 text-[10px] bg-violet-500/15 text-violet-400 px-2 py-0.5 rounded-full font-bold shrink-0">
                  <Lock className="w-2.5 h-2.5" /> Pro
                </span>
              </button>
            );
          }

          return (
            <button
              key={key}
              onClick={() => onNavigate(key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 group relative ${
                active
                  ? "bg-violet-500/15 text-violet-700 dark:text-violet-200"
                  : "text-slate-500 dark:text-white/40 hover:text-slate-800 dark:hover:text-white/80 hover:bg-slate-100 dark:hover:bg-white/5"
              }`}
            >
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-violet-500 rounded-full" />
              )}
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all ${
                  active
                    ? "bg-violet-500/20"
                    : "bg-slate-100 dark:bg-white/5 group-hover:bg-slate-200 dark:group-hover:bg-white/10"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 transition-colors ${
                    active
                      ? "text-violet-600 dark:text-violet-300"
                      : "text-slate-400 dark:text-white/35 group-hover:text-slate-600 dark:group-hover:text-white/60"
                  }`}
                />
              </span>
              <span className="flex-1 text-left">{label}</span>
              {active && (
                <span className="w-1.5 h-1.5 rounded-full bg-violet-500/80 shrink-0" />
              )}
            </button>
          );
        })}

        {/* Notice */}
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-slate-500 dark:text-white/40 hover:text-slate-800 dark:hover:text-white/80 hover:bg-slate-100 dark:hover:bg-white/5 transition-all duration-150 group">
          <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/5 group-hover:bg-slate-200 dark:group-hover:bg-white/10 flex items-center justify-center shrink-0 transition-all">
            <Bell className="w-3.5 h-3.5 text-slate-400 dark:text-white/35 group-hover:text-slate-600 dark:group-hover:text-white/60 transition-colors" />
          </span>
          <span className="flex-1 text-left">Notice</span>
          <span className="text-[10px] bg-violet-500/20 text-violet-600 dark:text-violet-300 px-1.5 py-0.5 rounded-full font-bold shrink-0">
            3
          </span>
        </button>
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-slate-200 dark:border-white/6 space-y-1">
        {/* Theme toggle */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-slate-500 dark:text-white/40 hover:text-slate-800 dark:hover:text-white/80 hover:bg-slate-100 dark:hover:bg-white/5 transition-all duration-150 group"
        >
          <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/5 group-hover:bg-slate-200 dark:group-hover:bg-white/10 flex items-center justify-center shrink-0 transition-all">
            {mounted &&
              (theme === "dark" ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition-colors" />
              ))}
          </span>
          {mounted
            ? theme === "dark"
              ? "Light Mode"
              : "Dark Mode"
            : "Toggle Theme"}
        </button>

        {/* Profile panel — replaces old logout button */}
        <ProfileDashboard orgId={orgId} />
      </div>
    </aside>
  );
}

// ─── Layout ───────────────────────────────────────────────────────────────────
interface LayoutProps {
  children: React.ReactNode;
  activeView: ActiveView;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  onNavigate: (view: ActiveView) => void;
  navItems: readonly NavItem[];
  subscription: SubscriptionAccess | null;
  orgId: string;
}

function Layout({
  children,
  activeView,
  sidebarOpen,
  setSidebarOpen,
  onNavigate,
  navItems,
  subscription,
  orgId,
}: LayoutProps) {
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-[#0d0523]">
      <Sidebar
        activeView={activeView}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onNavigate={onNavigate}
        navItems={navItems}
        subscription={subscription}
        orgId={orgId}
      />
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      {children}
    </div>
  );
}

// ─── Org Card ─────────────────────────────────────────────────────────────────
function OrgCard({
  org,
  onView,
  onEdit,
  onDelete,
}: {
  org: Organization;
  onView: (o: Organization) => void;
  onEdit: (o: Organization) => void;
  onDelete: (o: Organization) => void;
}) {
  const isActive = org.status === "Active";
  const initials = getInitials(org.name);
  return (
    <div
      onClick={() => onView(org)}
      className="group relative bg-white/5 border border-white/8 rounded-2xl hover:bg-white/8 hover:border-white/15 transition-all duration-200 cursor-pointer overflow-hidden"
    >
      <div
        className={`h-0.5 w-full ${isActive ? "bg-gradient-to-r from-violet-500 via-fuchsia-500 to-violet-500" : "bg-white/10"}`}
      />
      <div className="p-5">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center text-white text-sm font-bold shadow-md shadow-violet-900/40 shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0 mt-0.5">
            <h3 className="font-semibold text-[13px] text-white/80 group-hover:text-violet-300 transition-colors leading-tight truncate">
              {org.name}
            </h3>
            <p className="text-[11px] text-white/40 truncate mt-0.5">
              {org.theme}
            </p>
          </div>
          <span
            className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full border ${isActive ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/20" : "bg-white/8 text-white/30 border-white/10"}`}
          >
            {org.status}
          </span>
        </div>
        <div className="space-y-1.5 mb-4">
          {(
            [
              { Icon: Mail, val: org.email },
              { Icon: Phone, val: org.phone },
              {
                Icon: Calendar,
                val: new Date(org.foundedDate).toLocaleDateString(),
              },
            ] as { Icon: React.ElementType; val: string }[]
          ).map(({ Icon, val }) => (
            <div
              key={val}
              className="flex items-center gap-2 text-[11px] text-white/40"
            >
              <Icon className="w-3.5 h-3.5 text-white/20 shrink-0" />
              <span className="truncate">{val}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-end gap-1 pt-3 border-t border-white/6">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onView(org);
            }}
            className="p-1.5 text-white/30 hover:text-violet-300 hover:bg-violet-500/15 rounded-lg transition-all"
          >
            <Eye size={14} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(org);
            }}
            className="p-1.5 text-white/30 hover:text-emerald-300 hover:bg-emerald-500/15 rounded-lg transition-all"
          >
            <Edit size={14} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(org);
            }}
            className="p-1.5 text-white/30 hover:text-red-300 hover:bg-red-500/15 rounded-lg transition-all"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-white/5 border border-white/8 rounded-2xl p-5 animate-pulse">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-11 h-11 rounded-xl bg-white/8 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-3.5 bg-white/8 rounded w-3/4" />
          <div className="h-2.5 bg-white/5 rounded w-1/2" />
        </div>
      </div>
      <div className="space-y-2 mb-4">
        <div className="h-2.5 bg-white/5 rounded w-full" />
        <div className="h-2.5 bg-white/5 rounded w-4/5" />
        <div className="h-2.5 bg-white/5 rounded w-2/3" />
      </div>
      <div className="h-px bg-white/5 mt-4" />
    </div>
  );
}

// ─── Org Home / Overview Dashboard ───────────────────────────────────────────
function OrgHomeView({
  orgId,
  sidebarOpen,
  setSidebarOpen,
  onNavigate,
  subscription,
}: {
  orgId: string;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  onNavigate: (v: ActiveView) => void;
  subscription: SubscriptionAccess | null;
}) {
  const [stats, setStats] = useState<{
    totalStudents: number;
    totalBatches: number;
    totalBlogs: number;
    totalQuizzes: number;
    threatCount: number;
    safeCount: number;
  } | null>(null);
  const [orgName, setOrgName] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orgId) return;
    Promise.all([
      api.get(`/students/org/${orgId}`, { withCredentials: true }),
      api.get(`/batches/org/${orgId}`, { withCredentials: true }),
      api.get(`/blog`, { withCredentials: true }),
      api.get(`/quiz`, { withCredentials: true }),
      api.get(`/activity/feed/${orgId}?limit=1`, { withCredentials: true }),
      api.get(`/organization/me`, { withCredentials: true }),
    ]).then(([studRes, batchRes, blogRes, quizRes, actRes, orgRes]) => {
      const summary = actRes.data?.data?.summary;
      setOrgName(orgRes.data?.data?.organizationName ?? "");
      setStats({
        totalStudents: (studRes.data?.data ?? []).length,
        totalBatches:  (batchRes.data?.data ?? []).length,
        totalBlogs:    (blogRes.data?.data ?? []).length,
        totalQuizzes:  (quizRes.data?.data ?? []).length,
        threatCount:   summary?.threats ?? 0,
        safeCount:     summary?.safe ?? 0,
      });
    }).catch(() => {}).finally(() => setLoading(false));
  }, [orgId]);

  const safetyRate = stats
    ? stats.threatCount + stats.safeCount > 0
      ? Math.round((stats.safeCount / (stats.threatCount + stats.safeCount)) * 100)
      : null
    : null;

  const statCards = [
    { label: "Students",     value: stats?.totalStudents ?? "—", icon: GraduationCap, color: "from-violet-500/20 to-violet-600/10", iconColor: "text-violet-400", view: "students" as ActiveView },
    { label: "Batches",      value: stats?.totalBatches  ?? "—", icon: Users,         color: "from-blue-500/20 to-blue-600/10",   iconColor: "text-blue-400",   view: "students" as ActiveView },
    { label: "Blogs",        value: stats?.totalBlogs    ?? "—", icon: BookOpen,      color: "from-fuchsia-500/20 to-fuchsia-600/10", iconColor: "text-fuchsia-400", view: "blog" as ActiveView },
    { label: "Quizzes",      value: stats?.totalQuizzes  ?? "—", icon: Brain,         color: "from-amber-500/20 to-amber-600/10", iconColor: "text-amber-400",  view: "quiz" as ActiveView },
  ];

  const quickActions = [
    { label: "Manage Students",   icon: Users,      view: "students"   as ActiveView, desc: "Upload, assign batches, send invites" },
    { label: "Threat Activity",   icon: Activity,   view: "activity"   as ActiveView, desc: "Real-time feed of student scans" },
    { label: "Manage Blogs",      icon: BookOpen,   view: "blog"       as ActiveView, desc: "Create and publish articles" },
    { label: "Security Tips",     icon: Shield,     view: "tips"       as ActiveView, desc: "Curate tips shown in the extension" },
    { label: "Supervisors",       icon: UserCheck,  view: "supervisors" as ActiveView, desc: "Invite and assign supervisors" },
    { label: "Analytics",         icon: BarChart3,  view: "analytics"  as ActiveView, desc: subscription?.hasAnalytics ? "View detailed analytics" : "Pro feature — upgrade to unlock", locked: !subscription?.hasAnalytics },
  ];

  return (
    <main className="flex-1 overflow-auto">
      {/* Top bar */}
      <div className="sticky top-0 z-20 bg-white/80 dark:bg-[#0d0523]/90 backdrop-blur-xl border-b border-slate-200 dark:border-white/6 px-6 lg:px-8 py-4">
        <div className="flex items-center gap-3 pl-10 lg:pl-0">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden w-8 h-8 flex items-center justify-center text-slate-500 dark:text-white/40 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-all">
            <Menu className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-[17px] font-bold text-slate-900 dark:text-white">Overview</h1>
            <p className="text-[11px] text-slate-400 dark:text-white/40 font-medium">Your organisation at a glance</p>
          </div>
        </div>
      </div>

      <div className="p-6 lg:p-8 space-y-8 max-w-6xl">

        {/* Welcome banner */}
        <div className="relative rounded-2xl overflow-hidden bg-linear-to-br from-violet-600/25 via-purple-600/15 to-fuchsia-600/5 dark:from-violet-600/30 dark:via-purple-600/20 dark:to-fuchsia-600/10 border border-violet-500/20 p-6 sm:p-8">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-violet-500/10 via-transparent to-transparent pointer-events-none" />
          <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${subscription?.plan === "pro" ? "bg-violet-500/20 text-violet-300 border-violet-500/25" : "bg-white/8 text-white/50 border-white/10"}`}>
                  {subscription?.plan === "pro" ? "⚡ Pro Plan" : "Free Plan"}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-1">
                Welcome back{orgName ? `, ${orgName}` : ""} 👋
              </h2>
              <p className="text-sm text-slate-500 dark:text-white/50">Here's what's happening with your organisation today.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => onNavigate("students")} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors">
                <Users className="w-4 h-4" /> Manage Students
              </button>
              <button onClick={() => onNavigate("activity")} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/8 hover:bg-white/12 border border-white/10 dark:text-white text-slate-700 text-sm font-semibold transition-colors">
                <Activity className="w-4 h-4" /> Threat Feed
              </button>
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map(({ label, value, icon: Icon, color, iconColor, view }) => (
            <button key={label} onClick={() => onNavigate(view)}
              className={`group text-left bg-linear-to-br ${color} border border-white/8 dark:border-white/8 border-slate-200 rounded-2xl p-5 hover:scale-[1.02] transition-all duration-200`}>
              <div className={`w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center mb-3 ${iconColor}`}>
                <Icon className="w-4.5 h-4.5" />
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white">
                {loading ? <span className="inline-block w-8 h-6 bg-white/10 rounded animate-pulse" /> : value}
              </div>
              <div className="text-xs text-slate-500 dark:text-white/40 mt-0.5 flex items-center gap-1">
                {label} <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Safety score */}
          <div className="bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-slate-700 dark:text-white/70">Safety Score</h3>
            </div>
            {loading ? (
              <div className="h-20 bg-white/5 rounded-xl animate-pulse" />
            ) : safetyRate === null ? (
              <div className="text-center py-4">
                <p className="text-white/25 text-sm">No scan data yet</p>
                <p className="text-white/15 text-xs mt-1">Data appears once students use the extension</p>
              </div>
            ) : (
              <>
                <div className="flex items-end gap-2 mb-3">
                  <span className="text-4xl font-bold text-white">{safetyRate}%</span>
                  <span className="text-sm text-white/40 mb-1">safe browsing</span>
                </div>
                <div className="h-2.5 bg-white/8 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-700 ${safetyRate >= 80 ? "bg-emerald-500" : safetyRate >= 60 ? "bg-amber-500" : "bg-red-500"}`}
                    style={{ width: `${safetyRate}%` }} />
                </div>
                <div className="flex justify-between mt-2 text-xs text-white/30">
                  <span>{stats?.safeCount ?? 0} safe</span>
                  <span>{stats?.threatCount ?? 0} threats</span>
                </div>
              </>
            )}
            <button onClick={() => onNavigate("activity")} className="mt-4 w-full text-xs text-violet-400 hover:text-violet-300 font-semibold flex items-center justify-center gap-1 py-2 rounded-xl hover:bg-violet-500/10 transition-colors">
              View full feed <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick actions */}
          <div className="lg:col-span-2 bg-white dark:bg-white/3 border border-slate-200 dark:border-white/8 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-slate-700 dark:text-white/70 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {quickActions.map(({ label, icon: Icon, view, desc, locked }) => (
                <button key={label}
                  onClick={() => onNavigate(locked ? "billing" : view)}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all text-left group ${
                    locked
                      ? "border-slate-200 dark:border-white/5 opacity-50 cursor-default"
                      : "border-slate-200 dark:border-white/6 hover:border-violet-500/30 hover:bg-violet-500/5 dark:hover:bg-violet-500/8"
                  }`}>
                  <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center shrink-0 group-hover:bg-violet-500/20 transition-colors">
                    <Icon className="w-4 h-4 text-violet-500 dark:text-violet-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-semibold text-slate-800 dark:text-white/80 truncate">{label}</p>
                      {locked && <span className="text-[9px] bg-violet-500/15 text-violet-400 px-1.5 py-0.5 rounded-full font-bold shrink-0">PRO</span>}
                    </div>
                    <p className="text-xs text-slate-400 dark:text-white/30 truncate">{desc}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 dark:text-white/15 group-hover:text-violet-400 shrink-0 ml-auto transition-colors" />
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function OrganizationDashboard() {
  const [activeView, setActiveView] = useState<ActiveView>("org");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<"Newest" | "Oldest">("Newest");
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [orgStats, setOrgStats] = useState<any>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [orgId, setOrgId] = useState<string | null>(null);
  const [orgIdReady, setOrgIdReady] = useState(false);
  const [subscription, setSubscription] = useState<SubscriptionAccess | null>(
    null,
  );

  // ── Step 1: Read cookies on mount ─────────────────────────────────────────
  useEffect(() => {
    const cookies = document.cookie.split("; ").reduce(
      (acc, cookie) => {
        const [name, ...rest] = cookie.split("=");
        acc[name] = rest.join("=");
        return acc;
      },
      {} as Record<string, string>,
    );

    const role = cookies["effectiveRole"] || null;
    const cookieOrgId = cookies["orgId"]
      ? decodeURIComponent(cookies["orgId"])
      : null;

    setUserRole(role);

    if (cookieOrgId) {
      setOrgId(cookieOrgId);
      setOrgIdReady(true);
    } else {
      api
        .get<{ data: { id: string } }>("/organization/me")
        .then((res) => {
          setOrgId(res.data.data.id);
          setUserRole("organization");
        })
        .catch(() => {})
        .finally(() => setOrgIdReady(true));
    }
  }, []);

  // ── Step 2: Fetch subscription once orgId is ready ────────────────────────
  useEffect(() => {
    if (!orgId) return;

    api
      .get<{ data: SubscriptionAccess }>(`/organization/${orgId}/subscription`)
      .then((res) => setSubscription(res.data.data))
      .catch((err) => {
        if (err?.response?.status === 404) {
          setSubscription({
            plan: "free",
            status: "active",
            hasAnalytics: false,
            hasReports: false,
            expiresAt: null,
          });
        }
      });
  }, [orgId]);

  // ── Step 3: Poll after Stripe redirect ────────────────────────────────────
  useEffect(() => {
    if (!orgId) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("subscription") !== "success") return;

    window.history.replaceState({}, document.title, window.location.pathname);

    let attempts = 0;
    const poll = async () => {
      attempts++;
      try {
        const res = await api.get<{ data: SubscriptionAccess }>(
          `/organization/${orgId}/subscription`,
        );
        const sub = res.data.data;
        setSubscription(sub);
        if (sub.plan !== "pro" && attempts < 8) setTimeout(poll, 2000);
      } catch {
        if (attempts < 8) setTimeout(poll, 2000);
      }
    };
    setTimeout(poll, 1500);
  }, [orgId]);

  // ── Nav ───────────────────────────────────────────────────────────────────
  const filteredNavItems = useMemo(() => {
    if (userRole === "organization")
      return NAV_ITEMS.filter((item) => item.key !== "org");
    return NAV_ITEMS;
  }, [userRole]);

  useEffect(() => {
    if (userRole === "organization" && activeView === "org")
      setActiveView("home");
  }, [userRole, activeView]);

  // ── Data ──────────────────────────────────────────────────────────────────
  const fetchOrganizations = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await organizationService.getAll();
      if (res.success) setOrganizations(res.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeView === "org") fetchOrganizations();
  }, [activeView]);

  useEffect(() => {
    if (!selectedOrg) return;
    organizationService
      .getStats(selectedOrg.id)
      .then((res) => {
        if (res.success) setOrgStats(res.data);
      })
      .catch(() => {});
  }, [selectedOrg]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleViewComponents = (view: ActiveView) => {
    setActiveView(view);
    setSelectedOrg(null);
    setSidebarOpen(false);
  };

  const goToBilling = () => handleViewComponents("billing");

  // ── Shared layout props ───────────────────────────────────────────────────
  const layoutProps = {
    activeView,
    sidebarOpen,
    setSidebarOpen,
    onNavigate: handleViewComponents,
    navItems: filteredNavItems,
    subscription,
    orgId: orgId ?? "",
  };

  // ── Views ─────────────────────────────────────────────────────────────────
  if (activeView === "home")
    return (
      <Layout {...layoutProps}>
        {orgIdReady ? (
          <OrgHomeView
            orgId={orgId ?? ""}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            onNavigate={handleViewComponents}
            subscription={subscription}
          />
        ) : (
          <ViewLoader />
        )}
      </Layout>
    );

  if (activeView === "blog")
    return (
      <Layout {...layoutProps}>
        <BlogDashboard
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />
      </Layout>
    );

  if (activeView === "quiz")
    return (
      <Layout {...layoutProps}>
        <QuizDashboard
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />
      </Layout>
    );

  if (activeView === "tips")
    return (
      <Layout {...layoutProps}>
        <TipsDashboard
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />
      </Layout>
    );

  if (activeView === "students")
    return (
      <Layout {...layoutProps}>
        {orgIdReady ? (
          <StudentsDashboard
            orgId={orgId ?? ""}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
          />
        ) : (
          <ViewLoader />
        )}
      </Layout>
    );

  if (activeView === "activity")
    return (
      <Layout {...layoutProps}>
        {orgIdReady ? (
          <ActivityDashboard
            orgId={orgId ?? ""}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
          />
        ) : (
          <ViewLoader />
        )}
      </Layout>
    );

  if (activeView === "analytics")
    return (
      <Layout {...layoutProps}>
        {subscription === null ? (
          <ViewLoader />
        ) : !subscription.hasAnalytics ? (
          <LockedFeatureView label="Analytics" onUpgrade={goToBilling} />
        ) : orgIdReady ? (
          <AnalyticsDashboard
            orgId={orgId ?? ""}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
          />
        ) : (
          <ViewLoader />
        )}
      </Layout>
    );

  if (activeView === "reports")
    return (
      <Layout {...layoutProps}>
        {subscription === null ? (
          <ViewLoader />
        ) : !subscription.hasReports ? (
          <LockedFeatureView label="Reports" onUpgrade={goToBilling} />
        ) : orgIdReady ? (
          <ReportsDashboard
            orgId={orgId ?? ""}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
          />
        ) : (
          <ViewLoader />
        )}
      </Layout>
    );

  if (activeView === "supervisors")
    return (
      <Layout {...layoutProps}>
        {orgIdReady ? (
          <SupervisorsDashboard
            orgId={orgId ?? ""}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
          />
        ) : (
          <ViewLoader />
        )}
      </Layout>
    );

  // ── Billing view ──────────────────────────────────────────────────────────
  if (activeView === "billing")
    return (
      <Layout {...layoutProps}>
        <main className="flex-1 overflow-auto">
          {/* Topbar */}
          <div className="sticky top-0 z-20 bg-white/80 dark:bg-[#0d0523]/90 backdrop-blur-xl border-b border-slate-200 dark:border-white/6 px-6 lg:px-8 py-4">
            <div className="flex items-center gap-3 pl-10 lg:pl-0">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden w-8 h-8 flex items-center justify-center text-slate-500 dark:text-white/40 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-all"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div>
                <h1 className="text-[17px] font-bold text-slate-900 dark:text-white">
                  Billing & Subscription
                </h1>
                <p className="text-[11px] text-slate-400 dark:text-white/40 font-medium">
                  Manage your plan and usage
                </p>
              </div>
            </div>
          </div>

          {orgIdReady ? <BillingView orgId={orgId ?? ""} /> : <ViewLoader />}
        </main>
      </Layout>
    );

  // ── Default: org list view (admin) ────────────────────────────────────────
  return (
    <Layout {...layoutProps}>
      <main className="flex-1 overflow-auto">
        <div className="sticky top-0 z-20 bg-white/80 dark:bg-[#0d0523]/90 backdrop-blur-xl border-b border-slate-200 dark:border-white/6 px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3 pl-10 lg:pl-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-8 h-8 flex items-center justify-center text-slate-500 dark:text-white/40 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-all"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-[17px] font-bold text-slate-900 dark:text-white">
                Organizations
              </h1>
              <p className="text-[11px] text-slate-400 dark:text-white/40 font-medium">
                Manage all registered organizations
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 lg:p-8">
          {error && (
            <div className="mb-6 flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <p className="text-[13px] text-red-400">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {organizations.map((org) => (
                <OrgCard
                  key={org.id}
                  org={org}
                  onView={(o) => setSelectedOrg(o)}
                  onEdit={(o) => setSelectedOrg(o)}
                  onDelete={(o) => setSelectedOrg(o)}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </Layout>
  );
}
