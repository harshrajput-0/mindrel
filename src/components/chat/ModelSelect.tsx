"use client";

import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MODELS,
  CHAT_MODEL_OPTIONS,
  CODING_MODEL_OPTIONS,
  isModelId,
  type ModelId,
} from "@/lib/models";

interface ModelSelectProps {
  chatValue: ModelId; // used for normal conversation
  codingValue: ModelId; // used for /build
  onChatChange: (id: ModelId) => void;
  onCodingChange: (id: ModelId) => void;
  active: "chat" | "coding"; // which one the next message will use
}

// One row of the main menu. Hover (or click / arrow right) opens the list of models for it.
function ModelGroup({
  title,
  hint,
  value,
  options,
  onChange,
}: {
  title: string;
  hint?: string;
  value: ModelId;
  options: readonly { id: ModelId; label: string; provider: string }[];
  onChange: (id: ModelId) => void;
}) {
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className="py-2">
        <div className="flex min-w-0 flex-col">
          <span>
            {title}
            {hint && <span className="text-muted-foreground text-xs"> {hint}</span>}
          </span>
          <span className="text-muted-foreground truncate text-xs">{MODELS[value].label}</span>
        </div>
      </DropdownMenuSubTrigger>

      <DropdownMenuSubContent className="max-h-[60vh] w-65 overflow-y-auto">
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(id) => {
            if (isModelId(id)) onChange(id);
          }}
        >
          {options.map((m) => (
            <DropdownMenuRadioItem key={m.id} value={m.id}>
              <div className="flex flex-col">
                <span>{m.label}</span>
                <span className="text-muted-foreground text-xs capitalize">{m.provider}</span>
              </div>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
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
          className="text-muted-foreground max-w-25 shrink-0 gap-1 rounded-full sm:max-w-none"
          aria-label="Choose model"
        >
          <span className="truncate">{MODELS[shown].label}</span>
          <ChevronDown className="size-3.5 shrink-0" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent side="top" align="end" className="w-70">
        <ModelGroup
          title="Chat model"
          value={chatValue}
          options={CHAT_MODEL_OPTIONS}
          onChange={onChatChange}
        />
        <ModelGroup
          title="Coding model"
          hint="(for /build)"
          value={codingValue}
          options={CODING_MODEL_OPTIONS}
          onChange={onCodingChange}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
