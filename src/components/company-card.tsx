"use client";

import { CompanyWithJobs } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { JobRow } from "./job-row";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Building2,
  TrendingUp,
  Users,
  Calendar,
  ChevronRight,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

interface CompanyCardProps {
  company: CompanyWithJobs;
}

export function CompanyCard({ company }: CompanyCardProps) {
  const europeJobCount = company.jobs.filter((j) => j.is_europe).length;
  const priorityJobCount = company.jobs.filter((j) => j.is_priority).length;

  return (
    <Accordion type="single" collapsible defaultValue={company.id}>
      <AccordionItem value={company.id} className="border-zinc-800/50">
        <AccordionTrigger className="px-4 py-3 hover:no-underline md:px-6">
          <div className="flex flex-1 items-center gap-4 text-left">
            {/* Company icon */}
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-xs font-bold text-zinc-400">
              {company.name.slice(0, 2).toUpperCase()}
            </div>

            {/* Company info */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-zinc-100">
                  {company.name}
                </span>
                <Badge variant="secondary" className="text-[10px]">
                  {company.jobs.length} role{company.jobs.length !== 1 ? "s" : ""}
                </Badge>
                {europeJobCount > 0 && (
                  <Badge variant="europe" className="text-[10px]">
                    {europeJobCount} EU
                  </Badge>
                )}
                {priorityJobCount > 0 && (
                  <Badge variant="priority" className="text-[10px]">
                    {priorityJobCount} starred
                  </Badge>
                )}
              </div>
              {company.summary_ai && (
                <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                  {company.summary_ai}
                </p>
              )}
            </div>

            {/* Metadata */}
            <div className="hidden shrink-0 items-center gap-4 lg:flex">
              {company.latest_funding_round !== "Unknown" && (
                <div className="flex items-center gap-1 text-[11px] text-zinc-500">
                  <TrendingUp className="h-3 w-3" />
                  {company.latest_funding_round}
                </div>
              )}
              {company.funding_date && (
                <div className="flex items-center gap-1 text-[11px] text-zinc-500">
                  <Calendar className="h-3 w-3" />
                  {formatDate(company.funding_date)}
                </div>
              )}
              {company.co_investors.length > 0 && (
                <div className="flex items-center gap-1 text-[11px] text-zinc-500">
                  <Users className="h-3 w-3" />
                  {company.co_investors.slice(0, 2).join(", ")}
                  {company.co_investors.length > 2 &&
                    ` +${company.co_investors.length - 2}`}
                </div>
              )}
              <Badge variant="outline" className="text-[10px] text-zinc-600">
                {company.source_vc}
              </Badge>
            </div>
          </div>
        </AccordionTrigger>
        <AccordionContent className="px-2 md:px-4">
          {/* Mobile metadata */}
          <div className="mb-2 flex flex-wrap gap-2 px-3 lg:hidden">
            {company.latest_funding_round !== "Unknown" && (
              <Badge variant="secondary" className="text-[10px]">
                <TrendingUp className="mr-1 h-2.5 w-2.5" />
                {company.latest_funding_round}
              </Badge>
            )}
            <Badge variant="outline" className="text-[10px] text-zinc-600">
              via {company.source_vc}
            </Badge>
            {company.co_investors.length > 0 && (
              <Badge variant="secondary" className="text-[10px]">
                <Users className="mr-1 h-2.5 w-2.5" />
                {company.co_investors.join(", ")}
              </Badge>
            )}
          </div>

          {/* Jobs list */}
          <div className="space-y-0.5">
            {company.jobs.map((job) => (
              <JobRow key={job.id} job={job} />
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
