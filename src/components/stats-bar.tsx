"use client";

import { useAppStore } from "@/lib/store";
import {
  Briefcase,
  Globe,
  Building2,
  Star,
  Send,
} from "lucide-react";

export function StatsBar() {
  const getStats = useAppStore((s) => s.getStats);
  const stats = getStats();

  const items = [
    {
      label: "Total Roles",
      value: stats.totalJobs,
      icon: Briefcase,
      color: "text-zinc-300",
    },
    {
      label: "Europe",
      value: stats.europeJobs,
      icon: Globe,
      color: "text-blue-400",
    },
    {
      label: "Companies",
      value: stats.totalCompanies,
      icon: Building2,
      color: "text-zinc-300",
    },
    {
      label: "Starred",
      value: stats.priorityJobs,
      icon: Star,
      color: "text-amber-400",
    },
    {
      label: "Applied",
      value: stats.appliedJobs,
      icon: Send,
      color: "text-emerald-400",
    },
  ];

  return (
    <div className="border-b border-zinc-800 bg-zinc-950/50 px-4 py-2 md:px-6">
      <div className="flex items-center gap-6">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <item.icon className={`h-3.5 w-3.5 ${item.color}`} />
            <span className="text-xs font-medium text-zinc-50">
              {item.value}
            </span>
            <span className="text-[10px] text-zinc-500">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
