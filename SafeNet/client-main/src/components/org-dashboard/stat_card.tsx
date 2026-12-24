import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number | string;
  // Trend variant (org dashboard detail view)
  change?: string;
  trend?: "up" | "down";
  period?: string;
  // Icon variant (student dashboard)
  icon?: React.ElementType;
  color?: string;
}

export const StatCard = ({ title, value, change, trend, period, icon: Icon, color }: StatCardProps) => {
  if (Icon) {
    return (
      <div className="bg-white/5 border border-white/8 rounded-xl p-4 md:p-5 hover:bg-white/8 transition-all">
        <div className="flex items-center gap-2.5 mb-3">
          <div className={`w-8 h-8 rounded-lg bg-linear-to-br ${color ?? "from-violet-600 to-purple-700"} flex items-center justify-center`}>
            <Icon className="w-4 h-4 text-white" />
          </div>
          <p className="text-xs font-medium text-white/50">{title}</p>
        </div>
        <p className="text-2xl md:text-3xl font-bold text-white">{value}</p>
      </div>
    );
  }

  return (
    <div className="bg-white/5 border border-white/8 rounded-xl p-4 md:p-5 hover:bg-white/8 hover:border-white/15 transition-all">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs md:text-sm font-medium text-white/50">{title}</p>
        {trend === "up"
          ? <TrendingUp className="w-4 h-4 md:w-5 md:h-5 text-emerald-400" />
          : <TrendingDown className="w-4 h-4 md:w-5 md:h-5 text-red-400" />
        }
      </div>
      <p className="text-2xl md:text-3xl font-bold text-white mb-1">{value}</p>
      <p className="text-xs md:text-sm text-white/30">
        <span className={`font-semibold ${trend === "up" ? "text-emerald-400" : "text-red-400"}`}>
          {change}
        </span>{" "}
        {period}
      </p>
    </div>
  );
};
