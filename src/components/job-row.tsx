"use client";

import { Job, ApplicationStatus } from "@/lib/types";
import { useAppStore } from "@/lib/store";
import { Badge } from "@/components/ui/badge";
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
  Wishlist: "text-zinc-400",
  Applied: "text-blue-400",
  Interviewing: "text-purple-400",
  Offer: "text-emerald-400",
  Rejected: "text-red-400",
  Ghosted: "text-zinc-600",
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
    <div className="group flex items-center gap-3 rounded-md px-3 py-2 transition-colors hover:bg-zinc-800/50">
      {/* Priority star */}
      <button
        onClick={() => togglePriority(job.id)}
        className="shrink-0"
      >
        <Star
          className={`h-3.5 w-3.5 transition-colors ${
            job.is_priority
              ? "fill-amber-400 text-amber-400"
              : "text-zinc-700 hover:text-zinc-500"
          }`}
        />
      </button>

      {/* Job title & summary */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-zinc-200">
            {job.title}
          </span>
          <a
            href={job.url}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
          >
            <ExternalLink className="h-3 w-3 text-zinc-500 hover:text-zinc-300" />
          </a>
        </div>
        {job.summary_ai && (
          <p className="truncate text-[11px] text-zinc-500">{job.summary_ai}</p>
        )}
      </div>

      {/* Location */}
      <div className="hidden shrink-0 items-center gap-1 md:flex">
        <MapPin className="h-3 w-3 text-zinc-600" />
        <span className="max-w-[200px] truncate text-[11px] text-zinc-500">
          {locationDisplay}
        </span>
      </div>

      {/* Badges */}
      <div className="hidden shrink-0 gap-1 lg:flex">
        {job.is_europe && (
          <Badge variant="europe" className="text-[10px]">
            EU
          </Badge>
        )}
        <Badge variant="secondary" className="text-[10px]">
          {job.role_type}
        </Badge>
      </div>

      {/* Status dropdown */}
      <div className="shrink-0">
        <Select
          value={job.status}
          onValueChange={(v) => setJobStatus(job.id, v as ApplicationStatus)}
        >
          <SelectTrigger
            className={`h-7 w-[110px] border-zinc-800 text-[11px] ${STATUS_COLORS[job.status]}`}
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
