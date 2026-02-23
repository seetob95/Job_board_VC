"use client";

import { useState, useRef, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { EUROPEAN_COUNTRY_NAMES } from "@/lib/european-countries";
import type { ApplicationStatus, RoleType } from "@/lib/types";
import { ChevronDown, X, Globe, Star } from "lucide-react";

const ROLE_TYPES: RoleType[] = [
  "Engineering",
  "Product",
  "Design",
  "Data & Analytics",
  "Marketing",
  "Sales & Business Development",
  "Operations",
  "Finance & Accounting",
  "Legal & Compliance",
  "People & Talent",
  "Customer Success",
  "Security",
  "IT & Infrastructure",
  "Communications",
  "Research",
  "Executive",
  "Consulting",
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

interface FilterDropdownProps {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
}

function FilterDropdown({ label, options, selected, onToggle }: FilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition-colors ${
          selected.length > 0
            ? "border-zinc-900 bg-zinc-900 text-white"
            : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
        }`}
      >
        {label}
        {selected.length > 0 && (
          <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-white px-1 text-[10px] font-semibold text-zinc-900">
            {selected.length}
          </span>
        )}
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 max-h-64 w-56 overflow-y-auto rounded-lg border border-zinc-200 bg-white py-1 shadow-lg">
          {options.map((option) => {
            const isSelected = selected.includes(option);
            return (
              <button
                key={option}
                onClick={() => onToggle(option)}
                className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm transition-colors ${
                  isSelected
                    ? "bg-zinc-50 font-medium text-zinc-900"
                    : "text-zinc-600 hover:bg-zinc-50"
                }`}
              >
                <div
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    isSelected
                      ? "border-zinc-900 bg-zinc-900"
                      : "border-zinc-300"
                  }`}
                >
                  {isSelected && (
                    <svg className="h-3 w-3 text-white" viewBox="0 0 12 12" fill="none">
                      <path d="M3 6l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                {option}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Filters() {
  const {
    filters,
    vcs,
    setEuropeOnly,
    setCountries,
    setRoleTypes,
    setVCFirms,
    setStatuses,
    setPriorityOnly,
    resetFilters,
  } = useAppStore();

  const hasActiveFilters =
    filters.europeOnly ||
    filters.countries.length > 0 ||
    filters.roleTypes.length > 0 ||
    filters.vcFirms.length > 0 ||
    filters.statuses.length > 0 ||
    filters.priorityOnly;

  const toggleInArray = <T extends string>(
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

  const activeVCNames = vcs.filter((v) => v.is_active).map((v) => v.name);

  return (
    <div className="border-b border-zinc-200 bg-zinc-50/50 px-6 py-3">
      <div className="flex flex-col gap-2.5">
        {/* Filter dropdowns row */}
        <div className="flex flex-wrap items-center gap-2">
          <FilterDropdown
            label="Role"
            options={ROLE_TYPES}
            selected={filters.roleTypes}
            onToggle={(v) => toggleInArray(filters.roleTypes, v as RoleType, setRoleTypes)}
          />

          <FilterDropdown
            label="VC Firm"
            options={activeVCNames}
            selected={filters.vcFirms}
            onToggle={(v) => toggleInArray(filters.vcFirms, v, setVCFirms)}
          />

          <FilterDropdown
            label="Location"
            options={EUROPEAN_COUNTRY_NAMES}
            selected={filters.countries}
            onToggle={(v) => toggleInArray(filters.countries, v, setCountries)}
          />

          <FilterDropdown
            label="Status"
            options={STATUSES}
            selected={filters.statuses}
            onToggle={(v) => toggleInArray(filters.statuses, v as ApplicationStatus, setStatuses)}
          />

          {/* Europe toggle */}
          <button
            onClick={() => setEuropeOnly(!filters.europeOnly)}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition-colors ${
              filters.europeOnly
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            Europe Only
          </button>

          {/* Priority toggle */}
          <button
            onClick={() => setPriorityOnly(!filters.priorityOnly)}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition-colors ${
              filters.priorityOnly
                ? "border-amber-500 bg-amber-500 text-white"
                : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
            }`}
          >
            <Star className="h-3.5 w-3.5" />
            Starred
          </button>

          {/* Clear all */}
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="flex items-center gap-1 px-2 py-1.5 text-sm text-zinc-400 transition-colors hover:text-zinc-600"
            >
              <X className="h-3.5 w-3.5" />
              Clear all
            </button>
          )}
        </div>

        {/* Active filter tags */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-1.5">
            {filters.europeOnly && (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                Europe Only
                <button onClick={() => setEuropeOnly(false)} className="hover:text-blue-900">
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {filters.priorityOnly && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                Starred
                <button onClick={() => setPriorityOnly(false)} className="hover:text-amber-900">
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {filters.roleTypes.map((t) => (
              <span key={t} className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
                {t}
                <button onClick={() => toggleInArray(filters.roleTypes, t, setRoleTypes)} className="hover:text-zinc-900">
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            {filters.vcFirms.map((f) => (
              <span key={f} className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
                {f}
                <button onClick={() => toggleInArray(filters.vcFirms, f, setVCFirms)} className="hover:text-zinc-900">
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            {filters.countries.map((c) => (
              <span key={c} className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                {c}
                <button onClick={() => toggleInArray(filters.countries, c, setCountries)} className="hover:text-blue-900">
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            {filters.statuses.map((s) => (
              <span key={s} className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
                {s}
                <button onClick={() => toggleInArray(filters.statuses, s as ApplicationStatus, setStatuses)} className="hover:text-zinc-900">
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
