"use client";

import { useAppStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EUROPEAN_COUNTRY_NAMES } from "@/lib/european-countries";
import type { ApplicationStatus, RoleType } from "@/lib/types";
import { X, Filter, Star } from "lucide-react";

const ROLE_TYPES: RoleType[] = [
  "Engineering",
  "Product",
  "Design",
  "Data",
  "Marketing",
  "Sales",
  "Operations",
  "Finance",
  "Legal",
  "HR",
  "Other",
];

const STATUSES: ApplicationStatus[] = [
  "Wishlist",
  "Applied",
  "Interviewing",
  "Offer",
  "Rejected",
  "Ghosted",
];

export function Filters() {
  const {
    filters,
    vcs,
    setCountries,
    setRoleTypes,
    setVCFirms,
    setStatuses,
    setPriorityOnly,
    resetFilters,
  } = useAppStore();

  const hasActiveFilters =
    filters.countries.length > 0 ||
    filters.roleTypes.length > 0 ||
    filters.vcFirms.length > 0 ||
    filters.statuses.length > 0 ||
    filters.priorityOnly;

  const toggleArrayFilter = <T extends string>(
    current: T[],
    value: T,
    setter: (v: T[]) => void
  ) => {
    if (current.includes(value)) {
      setter(current.filter((v) => v !== value));
    } else {
      setter([...current, value]);
    }
  };

  return (
    <div className="border-b border-zinc-800 bg-zinc-950/30 px-4 py-3 md:px-6">
      <div className="flex flex-col gap-3">
        {/* Filter header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-zinc-500" />
            <span className="text-xs font-medium text-zinc-400">Filters</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={filters.priorityOnly ? "default" : "outline"}
              size="sm"
              className={`h-6 gap-1 px-2 text-[10px] ${
                filters.priorityOnly
                  ? "bg-amber-600 hover:bg-amber-700"
                  : "border-zinc-700 text-zinc-400"
              }`}
              onClick={() => setPriorityOnly(!filters.priorityOnly)}
            >
              <Star className="h-3 w-3" />
              Starred Only
            </Button>
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-[10px] text-zinc-500 hover:text-zinc-300"
                onClick={resetFilters}
              >
                <X className="mr-1 h-3 w-3" />
                Clear
              </Button>
            )}
          </div>
        </div>

        {/* Filter rows */}
        <div className="flex flex-wrap gap-4">
          {/* Role Type */}
          <div className="flex flex-wrap items-center gap-1">
            <span className="mr-1 text-[10px] font-medium uppercase tracking-wider text-zinc-600">
              Role
            </span>
            {ROLE_TYPES.slice(0, 7).map((type) => (
              <button
                key={type}
                onClick={() =>
                  toggleArrayFilter(filters.roleTypes, type, setRoleTypes)
                }
                className={`rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors ${
                  filters.roleTypes.includes(type)
                    ? "bg-zinc-700 text-zinc-50"
                    : "text-zinc-500 hover:bg-zinc-800/50 hover:text-zinc-300"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {/* VC Firms */}
          <div className="flex flex-wrap items-center gap-1">
            <span className="mr-1 text-[10px] font-medium uppercase tracking-wider text-zinc-600">
              VC
            </span>
            {vcs
              .filter((v) => v.is_active)
              .map((vc) => (
                <button
                  key={vc.id}
                  onClick={() =>
                    toggleArrayFilter(filters.vcFirms, vc.name, setVCFirms)
                  }
                  className={`rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors ${
                    filters.vcFirms.includes(vc.name)
                      ? "bg-zinc-700 text-zinc-50"
                      : "text-zinc-500 hover:bg-zinc-800/50 hover:text-zinc-300"
                  }`}
                >
                  {vc.name}
                </button>
              ))}
          </div>

          {/* Status */}
          <div className="flex flex-wrap items-center gap-1">
            <span className="mr-1 text-[10px] font-medium uppercase tracking-wider text-zinc-600">
              Status
            </span>
            {STATUSES.map((status) => (
              <button
                key={status}
                onClick={() =>
                  toggleArrayFilter(filters.statuses, status, setStatuses)
                }
                className={`rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors ${
                  filters.statuses.includes(status)
                    ? "bg-zinc-700 text-zinc-50"
                    : "text-zinc-500 hover:bg-zinc-800/50 hover:text-zinc-300"
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* European Countries (when Europe toggle is on) */}
          {filters.europeOnly && (
            <div className="flex flex-wrap items-center gap-1">
              <span className="mr-1 text-[10px] font-medium uppercase tracking-wider text-zinc-600">
                Country
              </span>
              {EUROPEAN_COUNTRY_NAMES.slice(0, 15).map((country) => (
                <button
                  key={country}
                  onClick={() =>
                    toggleArrayFilter(filters.countries, country, setCountries)
                  }
                  className={`rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors ${
                    filters.countries.includes(country)
                      ? "bg-blue-600/30 text-blue-300"
                      : "text-zinc-500 hover:bg-zinc-800/50 hover:text-zinc-300"
                  }`}
                >
                  {country}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Active filter badges */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-1">
            {filters.roleTypes.map((t) => (
              <Badge
                key={t}
                variant="secondary"
                className="cursor-pointer gap-1 text-[10px]"
                onClick={() =>
                  toggleArrayFilter(filters.roleTypes, t, setRoleTypes)
                }
              >
                {t}
                <X className="h-2.5 w-2.5" />
              </Badge>
            ))}
            {filters.vcFirms.map((f) => (
              <Badge
                key={f}
                variant="secondary"
                className="cursor-pointer gap-1 text-[10px]"
                onClick={() =>
                  toggleArrayFilter(filters.vcFirms, f, setVCFirms)
                }
              >
                {f}
                <X className="h-2.5 w-2.5" />
              </Badge>
            ))}
            {filters.countries.map((c) => (
              <Badge
                key={c}
                variant="europe"
                className="cursor-pointer gap-1 text-[10px]"
                onClick={() =>
                  toggleArrayFilter(filters.countries, c, setCountries)
                }
              >
                {c}
                <X className="h-2.5 w-2.5" />
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
