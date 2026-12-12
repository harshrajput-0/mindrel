// The commands in the "/" menu of the prompt box.
export type CommandId = "files" | "build" | "research" | "live";

export interface CommandItem {
  id: CommandId;
  label: string;
  hint: string;
  keywords: string; // what typing in the filter matches, besides the label
  toggle?: boolean; // shows a switch (Go live)
}

export const COMMANDS: CommandItem[] = [
  { id: "files", label: "Add files", hint: "Images and documents", keywords: "attach upload file" },
  { id: "build", label: "Build an app", hint: "/build", keywords: "create website app page" },
  {
    id: "research",
    label: "Research",
    hint: "/research · Powered by Exa",
    keywords: "search web papers exa find sources",
  },
  {
    id: "live",
    label: "Go live",
    hint: "Run builds in a live sandbox",
    keywords: "sandbox run preview",
    toggle: true,
  },
];

export function filterCommands(filter: string): CommandItem[] {
  const f = filter.trim().toLowerCase();
  if (!f) return COMMANDS;
  return COMMANDS.filter((c) => `${c.label} ${c.keywords}`.toLowerCase().includes(f));
}
