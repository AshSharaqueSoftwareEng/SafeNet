import React from "react";

export type AdminKpiItem = {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
};

const AdminKpiGrid = ({ items }: { items: AdminKpiItem[] }) => {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <div
          key={item.label}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-800/80 bg-slate-900/60 px-3 py-1.5"
        >
          {item.icon}
          <span className="text-xs text-slate-400">{item.label}</span>
          <span className="text-xs font-bold text-slate-100">{item.value}</span>
        </div>
      ))}
    </div>
  );
};

export default AdminKpiGrid;
