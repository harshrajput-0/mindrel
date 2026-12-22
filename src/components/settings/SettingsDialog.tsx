"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, User, SlidersHorizontal } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/useMobile";
import { settingsTabs } from "@/lib/data";
import { cn } from "@/lib/utils";
import type { useSettings } from "@/hooks/useSettings";
import type { SettingsTabDef } from "@/lib/types";
import { AccountPage } from "./AccountPage";
import { PreferencesTab } from "./PreferencesTab";
// import { BillingTab } from "./BillingTab"; // billing is not built yet

interface SettingsDialogProps {
  /**
   * The composition boundary for this feature — SettingsDialog plays the
   * same role here that a page plays elsewhere (wire one state hook to a
   * set of presentational components). Each pane below still only receives
   * the specific props it needs, never this whole object.
   */
  settings: ReturnType<typeof useSettings>;
}

// Every scrollable panel below uses this so the browser's own scrollbar
// never shows against the dark background — see "scrollbar-hide" in globals.css.
const scrollableTab = "flex-1 overflow-y-auto scrollbar-hide";

const tabIcons: Record<SettingsTabDef["id"], typeof User> = {
  account: User,
  appearance: SlidersHorizontal,
  // billing: CreditCard,
};

function TabPane({
  tab,
  settings,
}: {
  tab: SettingsTabDef["id"];
  settings: ReturnType<typeof useSettings>;
}) {
  if (tab === "account") return <AccountPage settings={settings} />;
  if (tab === "appearance") {
    return (
      <PreferencesTab
        theme={settings.theme}
        onThemeChange={settings.setTheme}
        font={settings.font}
        onFontChange={settings.setFont}
        colorTheme={settings.colorTheme}
        onColorThemeChange={settings.setColorTheme}
        density={settings.density}
        onDensityChange={settings.setDensity}
        accent={settings.accent}
        onAccentChange={settings.setAccent}
      />
    );
  }
  // return <BillingTab />;
  return null;
}

// The vertical nav that replaces the old horizontal, overflow-scrolling tab
// row. "rail" is the desktop/tablet style (always icon + label, since the
// dialog itself is already narrow — there's no separate collapsed state to
// worry about). "list" is the mobile home screen: bigger rows with a
// chevron, each one drilling into its own full-screen detail.
function NavList({
  variant,
  activeTab,
  onSelect,
}: {
  variant: "rail" | "list";
  activeTab: SettingsTabDef["id"];
  onSelect: (id: SettingsTabDef["id"]) => void;
}) {
  return (
    <nav
      className={
        variant === "rail" ? "border-border w-46 shrink-0 space-y-1 border-r p-4" : "space-y-1 p-3"
      }
    >
      {settingsTabs.map((tab) => {
        const Icon = tabIcons[tab.id];
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelect(tab.id)}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 text-left text-[13.5px]",
              variant === "rail" ? "py-2.5" : "py-3",
              variant === "rail" && active
                ? "bg-accent text-foreground font-medium"
                : "text-sub hover:bg-accent/60",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="flex-1">{tab.label}</span>
            {variant === "list" && <ChevronRight className="text-sub h-4 w-4 shrink-0" />}
          </button>
        );
      })}
    </nav>
  );
}

export function SettingsDialog({ settings }: SettingsDialogProps) {
  const isMobile = useIsMobile();
  const { open, setOpen, activeTab, setActiveTab } = settings;
  // Mobile only: are we showing the section list, or one section's detail?
  const [mobileDetail, setMobileDetail] = useState(false);

  // Always start back at the section list when Settings is reopened. Done
  // here (not in a useEffect) so the reset happens in the same event that
  // opens the dialog, instead of a follow-up render-triggered effect.
  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next) setMobileDetail(false);
  }

  function selectTab(id: SettingsTabDef["id"]) {
    setActiveTab(id);
    if (isMobile) setMobileDetail(true);
  }

  if (isMobile) {
    const activeLabel = settingsTabs.find((t) => t.id === activeTab)?.label ?? "Settings";

    return (
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent
          side="bottom"
          className="scrollbar-hide inset-0 flex h-screen w-screen max-w-none flex-col overflow-hidden rounded-none border-0 p-0 data-[side=bottom]:inset-0 data-[side=bottom]:h-screen data-[side=bottom]:border-t-0"
        >
          <SheetHeader className="border-border flex-row items-center gap-1 border-b">
            {mobileDetail && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setMobileDetail(false)}
                aria-label="Back"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            )}
            <SheetTitle>{mobileDetail ? activeLabel : "Settings"}</SheetTitle>
          </SheetHeader>

          <div className="relative min-h-0 flex-1 overflow-hidden">
            <div
              className={cn(
                "scrollbar-hide absolute inset-0 overflow-y-auto transition-transform duration-200 ease-in-out",
                mobileDetail ? "-translate-x-full" : "translate-x-0",
              )}
            >
              <NavList variant="list" activeTab={activeTab} onSelect={selectTab} />
            </div>
            <div
              className={cn(
                "scrollbar-hide absolute inset-0 overflow-y-auto px-4 pb-6 transition-transform duration-200 ease-in-out",
                mobileDetail ? "translate-x-0" : "translate-x-full",
              )}
            >
              <TabPane tab={activeTab} settings={settings} />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="flex h-[min(640px,85vh)] flex-col gap-0 p-0 sm:max-w-4xl">
        <DialogHeader className="border-border shrink-0 border-b px-6 py-5">
          <DialogTitle>Settings</DialogTitle>
        </DialogHeader>
        <div className="flex min-h-0 flex-1">
          <NavList variant="rail" activeTab={activeTab} onSelect={selectTab} />
          <div className={cn(scrollableTab, "px-8 py-7")}>
            <TabPane tab={activeTab} settings={settings} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
