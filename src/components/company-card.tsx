"use client";

import { useState } from "react";
import { CompanyWithJobs } from "@/lib/types";
import { JobRow } from "./job-row";
import {
  TrendingUp,
  Users,
  Calendar,
  ChevronDown,
  DollarSign,
  Award,
  ExternalLink,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

interface CompanyCardProps {
  company: CompanyWithJobs;
}

export function CompanyCard({ company }: CompanyCardProps) {
  const [expanded, setExpanded] = useState(true);
  const [showFunding, setShowFunding] = useState(false);

  return (
    <div className="border-b border-zinc-100">
      {/* Company header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-4 px-6 py-4 text-left transition-colors hover:bg-zinc-50"
      >
        {/* Company icon */}
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-sm font-bold text-zinc-500">
          {company.name.slice(0, 2).toUpperCase()}
        </div>

        {/* Company info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-semibold text-zinc-900">
              {company.name}
            </span>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
              {company.jobs.length} role{company.jobs.length !== 1 ? "s" : ""}
            </span>
            {company.jobs.some((j) => j.is_europe) && (
              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-600">
                {company.jobs.filter((j) => j.is_europe).length} EU
              </span>
            )}
          </div>
          {company.summary_ai && (
            <p className="mt-0.5 truncate text-xs text-zinc-500">
              {company.summary_ai}
            </p>
          )}
        </div>

        {/* Funding summary on desktop */}
        <div className="hidden shrink-0 items-center gap-4 lg:flex">
          {company.funding_amount && (
            <div className="flex items-center gap-1 text-xs text-zinc-500">
              <DollarSign className="h-3.5 w-3.5" />
              <span className="font-medium text-zinc-700">{company.funding_amount}</span>
              <span className="text-zinc-400">{company.latest_funding_round}</span>
            </div>
          )}
          {company.lead_investor && (
            <div className="flex items-center gap-1 text-xs text-zinc-500">
              <Award className="h-3.5 w-3.5" />
              <span>Led by {company.lead_investor}</span>
            </div>
          )}
          <span className="rounded-full border border-zinc-200 px-2 py-0.5 text-[11px] text-zinc-500">
            via {company.source_vc}
          </span>
        </div>

        <ChevronDown
          className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Expanded content */}
      {expanded && (
        <div className="px-6 pb-4">
          {/* Funding detail bar */}
          <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg bg-zinc-50 px-4 py-3">
            {/* Latest round */}
            {company.latest_funding_round !== "Unknown" && (
              <div className="flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5 text-zinc-400" />
                <span className="text-xs text-zinc-500">Latest Round:</span>
                <span className="text-xs font-semibold text-zinc-800">
                  {company.latest_funding_round}
                </span>
              </div>
            )}

            {/* Amount raised */}
            {company.funding_amount && (
              <div className="flex items-center gap-1.5">
                <DollarSign className="h-3.5 w-3.5 text-zinc-400" />
                <span className="text-xs text-zinc-500">Raised:</span>
                <span className="text-xs font-semibold text-zinc-800">
                  {company.funding_amount}
                </span>
              </div>
            )}

            {/* Date */}
            {company.funding_date && (
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                <span className="text-xs text-zinc-500">Date:</span>
                <span className="text-xs font-medium text-zinc-700">
                  {formatDate(company.funding_date)}
                </span>
              </div>
            )}

            {/* Lead investor */}
            {company.lead_investor && (
              <div className="flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 text-zinc-400" />
                <span className="text-xs text-zinc-500">Lead:</span>
                <span className="text-xs font-semibold text-zinc-800">
                  {company.lead_investor}
                </span>
              </div>
            )}

            {/* Co-investors */}
            {company.co_investors.length > 0 && (
              <div className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-zinc-400" />
                <span className="text-xs text-zinc-500">Also invested:</span>
                <span className="text-xs text-zinc-600">
                  {company.co_investors.join(", ")}
                </span>
              </div>
            )}

            {/* Source VC (visible on mobile only - already shown on desktop header) */}
            <div className="flex items-center gap-1.5 lg:hidden">
              <span className="text-xs text-zinc-500">Via:</span>
              <span className="text-xs font-medium text-zinc-700">
                {company.source_vc}
              </span>
            </div>

            {/* Toggle funding history */}
            {company.funding_history && company.funding_history.length > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowFunding(!showFunding);
                }}
                className="ml-auto text-xs font-medium text-blue-600 transition-colors hover:text-blue-800"
              >
                {showFunding ? "Hide" : "View"} full history
              </button>
            )}
          </div>

          {/* Funding history timeline */}
          {showFunding && company.funding_history && company.funding_history.length > 0 && (
            <div className="mb-3 ml-4 border-l-2 border-zinc-200 pl-4">
              {company.funding_history.map((event, idx) => (
                <div key={idx} className="relative mb-3 last:mb-0">
                  <div className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-zinc-300" />
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-xs font-semibold text-zinc-800">
                      {event.round}
                    </span>
                    {event.amount && (
                      <span className="text-xs font-medium text-emerald-600">
                        {event.amount}
                      </span>
                    )}
                    {event.date && (
                      <span className="text-xs text-zinc-400">
                        {formatDate(event.date)}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-zinc-500">
                    {event.lead_investor && (
                      <span>
                        <span className="text-zinc-400">Lead:</span>{" "}
                        <span className="font-medium text-zinc-600">{event.lead_investor}</span>
                      </span>
                    )}
                    {event.participants && event.participants.length > 0 && (
                      <span>
                        <span className="text-zinc-400">Participants:</span>{" "}
                        {event.participants.join(", ")}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Jobs list */}
          <div className="space-y-0.5">
            {company.jobs.map((job) => (
              <JobRow key={job.id} job={job} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
