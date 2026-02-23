"use client";

import { Job, ApplicationStatus } from "@/lib/types";
import { useAppStore } from "@/lib/store";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Star,
  ExternalLink,
  MapPin,
} from "lucide-react";

const STATUS_COLORS: Record<ApplicationStatus, string> = {
  Wishlist: "text-zinc-500",
  Applied: "text-blue-600",
  Interviewing: "text-purple-600",
  Offer: "text-emerald-600",
  Rejected: "text-red-500",
  Ghosted: "text-zinc-400",
};

interface JobRowProps {
  job: Job;
}

export function JobRow({ job }: JobRowProps) {
  const { togglePriority, setJobStatus } = useAppStore();

  const locationDisplay = job.location_tags
    .map((lt) => {
      const parts = [];
      if (lt.city) parts.push(lt.city);
      if (lt.country !== "Unspecified" && lt.country !== "Remote")
        parts.push(lt.country);
      if (lt.is_remote) parts.push("Remote");
      return parts.join(", ");
    })
    .join(" | ");

  return (
    <div className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-zinc-50">
      {/* Priority star */}
      <button
        onClick={() => togglePriority(job.id)}
        className="shrink-0"
      >
        <Star
          className={`h-4 w-4 transition-colors ${
            job.is_priority
              ? "fill-amber-400 text-amber-400"
              : "text-zinc-300 hover:text-zinc-400"
          }`}
        />
      </button>

      {/* Job title & summary */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-zinc-900">
            {job.title}
          </span>
          <a
            href={job.url}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
          >
            <ExternalLink className="h-3.5 w-3.5 text-zinc-400 hover:text-zinc-600" />
          </a>
        </div>
        {job.summary_ai && (
          <p className="truncate text-xs text-zinc-500">{job.summary_ai}</p>
        )}
      </div>

      {/* Location */}
      <div className="hidden shrink-0 items-center gap-1 md:flex">
        <MapPin className="h-3.5 w-3.5 text-zinc-400" />
        <span className="max-w-[200px] truncate text-xs text-zinc-500">
          {locationDisplay}
        </span>
      </div>

      {/* Badges */}
      <div className="hidden shrink-0 gap-1.5 lg:flex">
        {job.is_europe && (
          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-600">
            EU
          </span>
        )}
        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
          {job.role_type}
        </span>
      </div>

      {/* Status dropdown */}
      <div className="shrink-0">
        <Select
          value={job.status}
          onValueChange={(v) => setJobStatus(job.id, v as ApplicationStatus)}
        >
          <SelectTrigger
            className={`h-7 w-[110px] border-zinc-200 bg-white text-[11px] ${STATUS_COLORS[job.status]}`}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Wishlist">Wishlist</SelectItem>
            <SelectItem value="Applied">Applied</SelectItem>
            <SelectItem value="Interviewing">Interviewing</SelectItem>
            <SelectItem value="Offer">Offer</SelectItem>
            <SelectItem value="Rejected">Rejected</SelectItem>
            <SelectItem value="Ghosted">Ghosted</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
