"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { generateId } from "@/lib/utils";
import { Trash2, Plus, ExternalLink } from "lucide-react";

interface VCManagerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function VCManager({ open, onOpenChange }: VCManagerProps) {
  const { vcs, addVC, removeVC, toggleVC } = useAppStore();
  const [newName, setNewName] = useState("");
  const [newUrl, setNewUrl] = useState("");

  const handleAdd = () => {
    if (!newName.trim() || !newUrl.trim()) return;
    addVC({
      id: generateId(),
      name: newName.trim(),
      portfolio_url: newUrl.trim(),
      is_active: true,
    });
    setNewName("");
    setNewUrl("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-zinc-100">
            Manage VC Portfolios
          </DialogTitle>
          <DialogDescription>
            Add or remove VC portfolio URLs to scrape. Toggle VCs on/off to
            include them in your search.
          </DialogDescription>
        </DialogHeader>

        {/* Add new VC */}
        <div className="flex flex-col gap-2 rounded-lg border border-zinc-700 bg-zinc-800/50 p-3">
          <span className="text-xs font-medium text-zinc-300">
            Add New VC
          </span>
          <Input
            placeholder="VC Firm Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="h-8 border-zinc-700 bg-zinc-900 text-sm"
          />
          <Input
            placeholder="Portfolio URL (e.g. https://...)"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            className="h-8 border-zinc-700 bg-zinc-900 text-sm"
          />
          <Button
            size="sm"
            onClick={handleAdd}
            disabled={!newName.trim() || !newUrl.trim()}
            className="h-8 self-end"
          >
            <Plus className="mr-1 h-3 w-3" />
            Add
          </Button>
        </div>

        {/* VC list */}
        <div className="space-y-1">
          {vcs.map((vc) => (
            <div
              key={vc.id}
              className="flex items-center gap-3 rounded-lg border border-zinc-800 px-3 py-2"
            >
              <Switch
                checked={vc.is_active}
                onCheckedChange={() => toggleVC(vc.id)}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-sm font-medium ${
                      vc.is_active ? "text-zinc-200" : "text-zinc-500"
                    }`}
                  >
                    {vc.name}
                  </span>
                  {vc.is_active && (
                    <Badge variant="success" className="text-[10px]">
                      Active
                    </Badge>
                  )}
                </div>
                <a
                  href={vc.portfolio_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-300"
                >
                  {vc.portfolio_url}
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0 text-zinc-600 hover:text-red-400"
                onClick={() => removeVC(vc.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
