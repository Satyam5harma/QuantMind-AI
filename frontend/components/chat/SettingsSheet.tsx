"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Settings } from "lucide-react";

const PRESETS = [
  { value: "default", label: "Default" },
  { value: "code", label: "Code" },
  { value: "explain", label: "Explain" },
];

interface SettingsSheetProps {
  preset: string;
  onPresetChange: (preset: string) => void;
  systemPrompt: string;
  onSystemPromptChange: (prompt: string) => void;
}

export function SettingsSheet({
  preset,
  onPresetChange,
  systemPrompt,
  onSystemPromptChange,
}: SettingsSheetProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon">
          <Settings className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>
            Configure prompt presets and custom system instructions.
          </SheetDescription>
        </SheetHeader>
        <div className="mt-6 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="preset">Prompt preset</Label>
            <Select value={preset} onValueChange={onPresetChange}>
              <SelectTrigger id="preset">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRESETS.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="system-prompt">Custom system prompt</Label>
            <Textarea
              id="system-prompt"
              value={systemPrompt}
              onChange={(e) => onSystemPromptChange(e.target.value)}
              placeholder="Optional — overrides preset when set"
              rows={6}
            />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
