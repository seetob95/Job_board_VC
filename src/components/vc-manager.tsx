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
import { generateId } from "@/lib/utils";
import { Trash2, Plus, ExternalLink, Link } from "lucide-react";

interface VCManagerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function VCManager({ open, onOpenChange }: VCManagerProps) {
  const { vcs, addVC, removeVC, toggleVC } = useAppStore();
  const [newName, setNewName] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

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
    setShowAddForm(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleAdd();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto border-zinc-200 bg-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-zinc-900">
            Manage VC Portfolios
          </DialogTitle>
          <DialogDescription className="text-zinc-500">
            Add or remove VC portfolio URLs. Toggle VCs on/off to include them
            when scraping. You can add any VC by pasting their portfolio page URL.
          </DialogDescription>
        </DialogHeader>

        {/* Add new VC */}
        {!showAddForm ? (
          <Button
            variant="outline"
            size="sm"
            className="w-full gap-2 border-dashed border-zinc-300 text-zinc-600 hover:border-zinc-400 hover:bg-zinc-50"
            onClick={() => setShowAddForm(true)}
          >
            <Plus className="h-4 w-4" />
            Add a new VC
          </Button>
        ) : (
          <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
            <div className="mb-3 flex items-center gap-2">
              <Link className="h-4 w-4 text-zinc-400" />
              <span className="text-sm font-medium text-zinc-700">
                Add New VC
              </span>
            </div>
            <div className="space-y-2">
              <Input
                placeholder="VC Firm Name (e.g. Sequoia Capital)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={handleKeyDown}
                className="h-9 border-zinc-200 bg-white text-sm focus:border-zinc-400 focus:ring-zinc-400"
                autoFocus
              />
              <Input
                placeholder="Portfolio URL (e.g. https://www.sequoiacap.com/our-companies/)"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                onKeyDown={handleKeyDown}
                className="h-9 border-zinc-200 bg-white text-sm focus:border-zinc-400 focus:ring-zinc-400"
              />
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-8 border-zinc-200 text-zinc-600"
                onClick={() => {
                  setShowAddForm(false);
                  setNewName("");
                  setNewUrl("");
                }}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                className="h-8 bg-zinc-900 text-white hover:bg-zinc-800"
                onClick={handleAdd}
                disabled={!newName.trim() || !newUrl.trim()}
              >
                <Plus className="mr-1 h-3 w-3" />
                Add VC
              </Button>
            </div>
          </div>
        )}

        {/* VC list */}
        <div className="space-y-1.5">
          {vcs.map((vc) => (
            <div
              key={vc.id}
              className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors ${
                vc.is_active
                  ? "border-zinc-200 bg-white"
                  : "border-zinc-100 bg-zinc-50 opacity-60"
              }`}
            >
              <Switch
                checked={vc.is_active}
                onCheckedChange={() => toggleVC(vc.id)}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-sm font-medium ${
                      vc.is_active ? "text-zinc-800" : "text-zinc-400"
                    }`}
                  >
                    {vc.name}
                  </span>
                  {vc.is_active && (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-600">
                      Active
                    </span>
                  )}
                </div>
                <a
                  href={vc.portfolio_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-600"
                >
                  <span className="truncate">{vc.portfolio_url}</span>
                  <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                </a>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0 text-zinc-400 hover:bg-red-50 hover:text-red-500"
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
