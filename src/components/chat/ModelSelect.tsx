"use client";

import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MODELS, MODEL_OPTIONS, isModelId, type ModelId } from "@/lib/data/models";

interface ModelSelectProps {
  value: ModelId;
  onChange: (id: ModelId) => void;
}

// Small button next to the send button. Opens upward because it sits at
// the bottom of the screen.
export function ModelSelect({ value, onChange }: ModelSelectProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="max-w-28 shrink-0 gap-1 rounded-full text-muted-foreground sm:max-w-none"
          aria-label="Choose model"
        >
          <span className="truncate">{MODELS[value].label}</span>
          <ChevronDown className="size-3.5 shrink-0" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent side="top" align="end" className="w-64">
        <DropdownMenuLabel>Choose a model</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(id) => {
            if (isModelId(id)) onChange(id);
          }}
        >
          {MODEL_OPTIONS.map((m) => (
            <DropdownMenuRadioItem key={m.id} value={m.id}>
              <div className="flex flex-col">
                <span>{m.label}</span>
                <span className="text-xs text-muted-foreground capitalize">
                  {m.provider}
                </span>
              </div>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
