"use client";

import { useAppStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import {
  Search,
  Settings,
  RefreshCw,
  Loader2,
} from "lucide-react";

interface HeaderProps {
  onOpenVCManager: () => void;
  onTriggerScrape: () => void;
}

export function Header({ onOpenVCManager, onTriggerScrape }: HeaderProps) {
  const {
    setCommandOpen,
    isScraping,
    scrapeProgress,
    getStats,
  } = useAppStore();

  const stats = getStats();

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white">
      <div className="flex h-16 items-center justify-between px-6">
        {/* Left: Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 text-xs font-bold text-white">
            VC
          </div>
          <div>
            <h1 className="text-base font-semibold text-zinc-900">
              VC Portfolio Jobs
            </h1>
            <p className="text-xs text-zinc-500">
              {stats.totalCompanies} companies &middot; {stats.totalJobs} roles
            </p>
          </div>
        </div>

        {/* Center: Search bar */}
        <div className="hidden flex-1 justify-center px-8 md:flex">
          <div
            className="flex w-full max-w-md cursor-pointer items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm text-zinc-400 transition-colors hover:border-zinc-300 hover:bg-zinc-100"
            onClick={() => setCommandOpen(true)}
          >
            <Search className="h-4 w-4" />
            <span>Search by title, company, or keyword...</span>
            <kbd className="ml-auto hidden rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 md:inline-flex">
              <span>&#8984;</span>K
            </kbd>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 border-zinc-200 bg-white text-xs text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 md:hidden"
            onClick={() => setCommandOpen(true)}
          >
            <Search className="h-3.5 w-3.5" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 border-zinc-200 bg-white text-xs text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
            onClick={onTriggerScrape}
            disabled={isScraping}
          >
            {isScraping ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            <span className="hidden md:inline">
              {isScraping ? scrapeProgress || "Scraping..." : "Scrape"}
            </span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 border-zinc-200 bg-white text-xs text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
            onClick={onOpenVCManager}
          >
            <Settings className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Manage VCs</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
