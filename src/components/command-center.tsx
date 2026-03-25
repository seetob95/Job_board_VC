"use client";

import { useState, useCallback } from "react";
import { useAppStore } from "@/lib/store";
import { Header } from "./header";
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
    <div className="flex min-h-screen flex-col bg-white text-zinc-900">
      <Header
        onOpenVCManager={() => setVCManagerOpen(true)}
        onTriggerScrape={handleScrape}
      />
      <Filters />

      {/* Active search indicator */}
      {filters.searchQuery && (
        <div className="flex items-center gap-2 border-b border-zinc-200 bg-zinc-50 px-6 py-2">
          <span className="text-xs text-zinc-500">
            Showing results for:{" "}
            <span className="font-medium text-zinc-800">
              &ldquo;{filters.searchQuery}&rdquo;
            </span>
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="h-5 px-1.5 text-[10px] text-zinc-400 hover:text-zinc-600"
            onClick={() => setSearchQuery("")}
          >
            Clear
          </Button>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1">
        {isScraping && (
          <div className="flex items-center justify-center gap-2 border-b border-zinc-200 bg-blue-50 py-3">
            <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
            <span className="text-sm text-blue-700">
              Scanning VC portfolios...
            </span>
          </div>
        )}

        {companiesWithJobs.length === 0 && !isScraping ? (
          <div className="flex flex-col items-center justify-center gap-4 py-20">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100">
              <Inbox className="h-8 w-8 text-zinc-400" />
            </div>
            <div className="text-center">
              <h2 className="text-lg font-semibold text-zinc-800">
                No roles loaded yet
              </h2>
              <p className="mt-1 max-w-sm text-sm text-zinc-500">
                Click &ldquo;Scrape&rdquo; to pull jobs from your configured VC
                portfolios, or load demo data to explore the interface.
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleScrape}
                className="gap-2 bg-zinc-900 text-white hover:bg-zinc-800"
              >
                <Briefcase className="h-4 w-4" />
                Start Scraping
              </Button>
              <Button
                variant="outline"
                className="border-zinc-200 text-zinc-600 hover:bg-zinc-50"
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
          <div>
            {/* Results header */}
            <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-2.5">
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
