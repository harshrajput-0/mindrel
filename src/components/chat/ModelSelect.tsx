"use client";

import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MODELS,
  CHAT_MODEL_OPTIONS,
  CODING_MODEL_OPTIONS,
  isModelId,
  type ModelId,
} from "@/lib/data/models";

interface ModelSelectProps {
  chatValue: ModelId; // used for normal conversation
  codingValue: ModelId; // used for /build
  onChatChange: (id: ModelId) => void;
  onCodingChange: (id: ModelId) => void;
  active: "chat" | "coding"; // which one the next message will use
}

// Small button next to the send button. Opens upward because it sits at
// the bottom of the screen. It shows the model the next message will use:
// the chat model normally, the coding model while you are writing a /build message.
export function ModelSelect({
  chatValue,
  codingValue,
  onChatChange,
  onCodingChange,
  active,
}: ModelSelectProps) {
  const shown = active === "coding" ? codingValue : chatValue;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-muted-foreground max-w-28 shrink-0 gap-1 rounded-full sm:max-w-none"
          aria-label="Choose model"
        >
          <span className="truncate">{MODELS[shown].label}</span>
          <ChevronDown className="size-3.5 shrink-0" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent side="top" align="end" className="max-h-[70vh] w-64 overflow-y-auto">
        <DropdownMenuLabel>Chat model</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={chatValue}
          onValueChange={(id) => {
            if (isModelId(id)) onChatChange(id);
          }}
        >
          {CHAT_MODEL_OPTIONS.map((m) => (
            <DropdownMenuRadioItem key={m.id} value={m.id}>
              <div className="flex flex-col">
                <span>{m.label}</span>
                <span className="text-muted-foreground text-xs capitalize">{m.provider}</span>
              </div>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>

        <DropdownMenuSeparator />

        <DropdownMenuLabel>Coding model (for /build)</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={codingValue}
          onValueChange={(id) => {
            if (isModelId(id)) onCodingChange(id);
          }}
        >
          {CODING_MODEL_OPTIONS.map((m) => (
            <DropdownMenuRadioItem key={m.id} value={m.id}>
              <div className="flex flex-col">
                <span>{m.label}</span>
                <span className="text-muted-foreground text-xs capitalize">{m.provider}</span>
              </div>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
