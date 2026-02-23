"use client";

import { useEffect, useRef, useState } from "react";
import { useAppStore } from "@/lib/store";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Briefcase,
  Building2,
  Star,
  Globe,
} from "lucide-react";

export function SearchDialog() {
  const {
    commandOpen,
    setCommandOpen,
    companies,
    jobs,
    setSearchQuery,
    togglePriority,
  } = useAppStore();

  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandOpen(!commandOpen);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [commandOpen, setCommandOpen]);

  useEffect(() => {
    if (commandOpen) {
      setTimeout(() => inputRef.current?.focus(), 0);
    } else {
      setQuery("");
    }
  }, [commandOpen]);

  const q = query.toLowerCase();
  const matchedJobs = q
    ? jobs
        .filter(
          (j) =>
            j.title.toLowerCase().includes(q) ||
            (j.summary_ai && j.summary_ai.toLowerCase().includes(q))
        )
        .slice(0, 10)
    : [];

  const matchedCompanies = q
    ? companies
        .filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            (c.summary_ai && c.summary_ai.toLowerCase().includes(q))
        )
        .slice(0, 5)
    : [];

  const handleSelect = (type: "job" | "company", id: string) => {
    if (type === "job") {
      const job = jobs.find((j) => j.id === id);
      if (job?.url) {
        window.open(job.url, "_blank");
      }
    } else {
      // Filter to company
      const company = companies.find((c) => c.id === id);
      if (company) {
        setSearchQuery(company.name);
      }
    }
    setCommandOpen(false);
  };

  const handleApplySearch = () => {
    setSearchQuery(query);
    setCommandOpen(false);
  };

  return (
    <Dialog open={commandOpen} onOpenChange={setCommandOpen}>
      <DialogContent className="top-[20%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl">
        <DialogTitle className="sr-only">Search roles and companies</DialogTitle>
        {/* Search input */}
        <div className="flex items-center border-b border-zinc-700 px-3">
          <Search className="mr-2 h-4 w-4 shrink-0 text-zinc-500" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleApplySearch();
              if (e.key === "Escape") setCommandOpen(false);
            }}
            placeholder="Search roles, companies..."
            className="flex h-12 w-full bg-transparent py-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-500"
          />
        </div>

        {/* Results */}
        <div className="max-h-[300px] overflow-y-auto p-2">
          {!q && (
            <div className="px-3 py-6 text-center text-xs text-zinc-500">
              Start typing to search across all roles and companies...
            </div>
          )}

          {q && matchedCompanies.length === 0 && matchedJobs.length === 0 && (
            <div className="px-3 py-6 text-center text-xs text-zinc-500">
              No results for &ldquo;{query}&rdquo;
            </div>
          )}

          {matchedCompanies.length > 0 && (
            <div className="mb-2">
              <div className="px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-zinc-600">
                Companies
              </div>
              {matchedCompanies.map((c) => (
                <button
                  key={c.id}
                  onClick={() => handleSelect("company", c.id)}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-zinc-300 hover:bg-zinc-800"
                >
                  <Building2 className="h-3.5 w-3.5 text-zinc-500" />
                  <span className="flex-1 truncate">{c.name}</span>
                  <Badge variant="outline" className="text-[10px]">
                    {c.source_vc}
                  </Badge>
                </button>
              ))}
            </div>
          )}

          {matchedJobs.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-zinc-600">
                Roles
              </div>
              {matchedJobs.map((j) => {
                const company = companies.find((c) => c.id === j.company_id);
                return (
                  <button
                    key={j.id}
                    onClick={() => handleSelect("job", j.id)}
                    className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-zinc-300 hover:bg-zinc-800"
                  >
                    <Briefcase className="h-3.5 w-3.5 text-zinc-500" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm">{j.title}</div>
                      {company && (
                        <div className="truncate text-[11px] text-zinc-500">
                          {company.name}
                        </div>
                      )}
                    </div>
                    {j.is_europe && (
                      <Globe className="h-3 w-3 text-blue-400" />
                    )}
                    {j.is_priority && (
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {q && (
          <div className="border-t border-zinc-700 p-2">
            <button
              onClick={handleApplySearch}
              className="w-full rounded-md px-3 py-1.5 text-left text-xs text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
            >
              Press <kbd className="rounded border border-zinc-700 bg-zinc-800 px-1 py-0.5 text-[10px]">Enter</kbd> to filter dashboard by &ldquo;{query}&rdquo;
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
