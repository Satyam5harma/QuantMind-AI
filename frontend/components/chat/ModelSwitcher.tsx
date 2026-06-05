"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { OllamaModel } from "@/lib/api";
import { Sparkles } from "lucide-react";

const FALLBACK_MODELS = ["phi3", "tinyllama"];

interface ModelSwitcherProps {
  models: OllamaModel[];
  value: string;
  onChange: (model: string) => void;
  disabled?: boolean;
}

export function ModelSwitcher({
  models,
  value,
  onChange,
  disabled,
}: ModelSwitcherProps) {
  const options =
    models.length > 0
      ? models
      : FALLBACK_MODELS.map((name) => ({ name, highlighted: true }));

  const sorted = [...options].sort((a, b) => {
    if (a.highlighted && !b.highlighted) return -1;
    if (!a.highlighted && b.highlighted) return 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Select model" />
      </SelectTrigger>
      <SelectContent>
        {sorted.map((model) => (
          <SelectItem key={model.name} value={model.name}>
            <span className="flex items-center gap-2">
              {model.highlighted && (
                <Sparkles className="h-3 w-3 text-yellow-400" />
              )}
              {model.name}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
