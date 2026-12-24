import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "danger" | "warning";

type AdminStateCardProps = {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  tone?: Tone;
  action?: React.ReactNode;
  className?: string;
};

const toneClasses: Record<Tone, string> = {
  neutral: "border-slate-700/70 bg-slate-900/70",
  danger: "border-red-500/40 bg-red-500/5",
  warning: "border-amber-500/40 bg-amber-500/10",
};

const AdminStateCard = ({
  title,
  description,
  icon,
  tone = "neutral",
  action,
  className,
}: AdminStateCardProps) => {
  return (
    <Card className={cn(toneClasses[tone], className)}>
      <CardHeader className="space-y-1 px-4 py-3">
        <CardTitle className="flex items-center gap-2 text-sm text-slate-100">
          {icon}
          <span>{title}</span>
        </CardTitle>
        {description ? (
          <CardDescription className="text-xs text-slate-300">{description}</CardDescription>
        ) : null}
      </CardHeader>
      {action ? <CardContent className="px-4 pb-3 pt-0">{action}</CardContent> : null}
    </Card>
  );
};

export default AdminStateCard;
