"use client";

import { useAppStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Search,
  Settings,
  RefreshCw,
  Globe,
  Loader2,
} from "lucide-react";

interface HeaderProps {
  onOpenVCManager: () => void;
  onTriggerScrape: () => void;
}

export function Header({ onOpenVCManager, onTriggerScrape }: HeaderProps) {
  const {
    filters,
    setEuropeOnly,
    setCommandOpen,
    isScraping,
    scrapeProgress,
  } = useAppStore();

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur supports-[backdrop-filter]:bg-zinc-950/60">
      <div className="flex h-14 items-center justify-between px-4 md:px-6">
        {/* Left: Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
            VC
          </div>
          <div>
            <h1 className="text-sm font-semibold text-zinc-50">
              VC Portfolio Aggregator
            </h1>
            <p className="text-[10px] text-zinc-500">Euro-Focus Command Center</p>
          </div>
        </div>

        {/* Center: Europe Toggle */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400">Global</span>
            <Switch
              checked={filters.europeOnly}
              onCheckedChange={setEuropeOnly}
            />
            <span
              className={`text-xs font-medium ${
                filters.europeOnly ? "text-blue-400" : "text-zinc-400"
              }`}
            >
              <Globe className="mr-1 inline h-3 w-3" />
              Europe
            </span>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 border-zinc-700 bg-zinc-900 text-xs text-zinc-300 hover:text-zinc-50"
            onClick={() => setCommandOpen(true)}
          >
            <Search className="h-3 w-3" />
            <span className="hidden md:inline">Search</span>
            <kbd className="pointer-events-none ml-1 hidden h-5 select-none items-center gap-1 rounded border border-zinc-700 bg-zinc-800 px-1.5 font-mono text-[10px] font-medium text-zinc-400 md:inline-flex">
              <span className="text-[10px]">&#8984;</span>K
            </kbd>
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 border-zinc-700 bg-zinc-900 text-xs text-zinc-300 hover:text-zinc-50"
            onClick={onTriggerScrape}
            disabled={isScraping}
          >
            {isScraping ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <RefreshCw className="h-3 w-3" />
            )}
            <span className="hidden md:inline">
              {isScraping ? scrapeProgress || "Scraping..." : "Scrape"}
            </span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-zinc-400 hover:text-zinc-50"
            onClick={onOpenVCManager}
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
