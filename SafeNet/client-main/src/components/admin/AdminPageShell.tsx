import React from "react";
import { cn } from "@/lib/utils";

type AdminPageShellProps = {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
};

const AdminPageShell = ({
  title,
  description,
  icon,
  actions,
  children,
  className,
  contentClassName,
}: AdminPageShellProps) => {
  return (
    <section
      className={cn(
        "mx-auto w-full space-y-2.5 rounded-xl border border-slate-800/70 bg-linear-to-br from-slate-950 via-slate-950 to-slate-900/85 p-2.5 sm:space-y-3 sm:p-3",
        className,
      )}
    >
      <header className="flex flex-col gap-1.5 rounded-lg border border-slate-800/80 bg-linear-to-r from-violet-500/10 via-transparent to-cyan-500/10 px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="flex min-w-0 items-center gap-2">
          {icon ? (
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-violet-300/30 bg-violet-500/20 text-violet-100 [&_svg]:h-3.5 [&_svg]:w-3.5">
              {icon}
            </span>
          ) : null}
          <div className="min-w-0 flex items-baseline gap-2.5 flex-wrap">
            <h1 className="truncate text-sm font-semibold tracking-tight text-slate-100 sm:text-base">
              {title}
            </h1>
            {description ? (
              <p className="line-clamp-1 text-xs leading-snug text-slate-400 hidden sm:block">
                {description}
              </p>
            ) : null}
          </div>
        </div>
        {actions ? (
          <div className="flex w-full shrink-0 flex-wrap items-center gap-1.5 sm:w-auto sm:justify-end">
            {actions}
          </div>
        ) : null}
      </header>

      <div className={cn("space-y-3", contentClassName)}>{children}</div>
    </section>
  );
};

export default AdminPageShell;
