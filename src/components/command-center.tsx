"use client";

import { useState, useCallback } from "react";
import { useAppStore } from "@/lib/store";
import { Header } from "./header";
import { StatsBar } from "./stats-bar";
import { Filters } from "./filters";
import { CompanyCard } from "./company-card";
import { VCManager } from "./vc-manager";
import { SearchDialog } from "./search-dialog";
import { Briefcase, Loader2, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CommandCenter() {
  const [vcManagerOpen, setVCManagerOpen] = useState(false);
  const {
    getFilteredCompaniesWithJobs,
    isScraping,
    setIsScraping,
    setScrapeProgress,
    addCompanies,
    addJobs,
    vcs,
    filters,
    setSearchQuery,
  } = useAppStore();

  const companiesWithJobs = getFilteredCompaniesWithJobs();
  const totalFilteredJobs = companiesWithJobs.reduce(
    (acc, c) => acc + c.jobs.length,
    0
  );

  const handleScrape = useCallback(async () => {
    setIsScraping(true);
    setScrapeProgress("Starting...");

    const activeVCs = vcs.filter((v) => v.is_active);

    for (let i = 0; i < activeVCs.length; i++) {
      const vc = activeVCs[i];
      setScrapeProgress(`Scraping ${vc.name} (${i + 1}/${activeVCs.length})...`);

      try {
        const res = await fetch("/api/scrape", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vc_name: vc.name,
            portfolio_url: vc.portfolio_url,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data.companies) addCompanies(data.companies);
          if (data.jobs) addJobs(data.jobs);
        }
      } catch (err) {
        console.error(`Failed to scrape ${vc.name}:`, err);
      }
    }

    // Try AI enrichment
    setScrapeProgress("Enriching with AI...");
    try {
      await fetch("/api/ai", { method: "POST" });
    } catch {
      // AI enrichment is optional
    }

    setIsScraping(false);
    setScrapeProgress("");
  }, [vcs, setIsScraping, setScrapeProgress, addCompanies, addJobs]);

  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-50">
      <Header
        onOpenVCManager={() => setVCManagerOpen(true)}
        onTriggerScrape={handleScrape}
      />
      <StatsBar />
      <Filters />

      {/* Active search indicator */}
      {filters.searchQuery && (
        <div className="flex items-center gap-2 border-b border-zinc-800 bg-zinc-900/50 px-4 py-2 md:px-6">
          <span className="text-xs text-zinc-400">
            Showing results for:{" "}
            <span className="font-medium text-zinc-200">
              &ldquo;{filters.searchQuery}&rdquo;
            </span>
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="h-5 px-1.5 text-[10px] text-zinc-500"
            onClick={() => setSearchQuery("")}
          >
            Clear
          </Button>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1">
        {isScraping && (
          <div className="flex items-center justify-center gap-2 border-b border-zinc-800 bg-blue-950/20 py-3">
            <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
            <span className="text-sm text-blue-300">
              Scanning VC portfolios...
            </span>
          </div>
        )}

        {companiesWithJobs.length === 0 && !isScraping ? (
          <div className="flex flex-col items-center justify-center gap-4 py-20">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-800">
              <Inbox className="h-8 w-8 text-zinc-600" />
            </div>
            <div className="text-center">
              <h2 className="text-lg font-semibold text-zinc-300">
                No roles loaded yet
              </h2>
              <p className="mt-1 max-w-sm text-sm text-zinc-500">
                Click the &ldquo;Scrape&rdquo; button to pull jobs from your configured VC
                portfolios, or add demo data to explore the interface.
              </p>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleScrape} className="gap-2">
                <Briefcase className="h-4 w-4" />
                Start Scraping
              </Button>
              <Button
                variant="outline"
                className="border-zinc-700 text-zinc-300"
                onClick={async () => {
                  try {
                    const res = await fetch("/api/scrape", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ demo: true }),
                    });
                    if (res.ok) {
                      const data = await res.json();
                      if (data.companies) addCompanies(data.companies);
                      if (data.jobs) addJobs(data.jobs);
                    }
                  } catch (err) {
                    console.error("Failed to load demo data:", err);
                  }
                }}
              >
                Load Demo Data
              </Button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/50">
            {/* Results header */}
            <div className="flex items-center justify-between px-4 py-2 md:px-6">
              <span className="text-xs text-zinc-500">
                {companiesWithJobs.length} compan{companiesWithJobs.length !== 1 ? "ies" : "y"} &middot;{" "}
                {totalFilteredJobs} role{totalFilteredJobs !== 1 ? "s" : ""}
              </span>
            </div>

            {/* Company cards */}
            {companiesWithJobs.map((company) => (
              <CompanyCard key={company.id} company={company} />
            ))}
          </div>
        )}
      </main>

      {/* Modals */}
      <VCManager open={vcManagerOpen} onOpenChange={setVCManagerOpen} />
      <SearchDialog />
    </div>
  );
}
