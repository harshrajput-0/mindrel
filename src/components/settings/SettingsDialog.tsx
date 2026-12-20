"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useIsMobile } from "@/hooks/useMobile";
import { settingsTabs } from "@/lib/data";
import type { useSettings } from "@/hooks/useSettings";
import type { SettingsTabDef } from "@/lib/types";
import { GeneralTab } from "./GeneralTab";
import { NotificationsTab } from "./NotificationsTab";
import { PreferencesTab } from "./PreferencesTab";
import { SecurityTab } from "./SecurityTab";
import { AccountTab } from "./AccountTab";

interface SettingsDialogProps {
  /**
   * The composition boundary for this feature — SettingsDialog plays the
   * same role here that a page plays elsewhere (wire one state hook to a
   * set of presentational components). Each tab below still only receives
   * the specific props it needs, never this whole object.
   */
  settings: ReturnType<typeof useSettings>;
}

// Every scrollable panel below (each tab's content, plus the mobile sheet)
// uses this so the browser's own scrollbar never shows against the dark
// background — see the "scrollbar-hide" utility in globals.css.
const scrollableTab = "flex-1 overflow-y-auto scrollbar-hide";

export function SettingsDialog({ settings }: SettingsDialogProps) {
  const isMobile = useIsMobile();
  const {
    open,
    setOpen,
    activeTab,
    setActiveTab,
    name,
    updateName,
    saveName,
    nameError,
    avatarUrl,
    updateAvatar,
    removeAvatar,
    avatarError,
    notifPrefs,
    toggleNotif,
    theme,
    setTheme,
    density,
    setDensity,
    accent,
    setAccent,
    liveSandbox,
    updateLiveSandbox,
    liveSandboxError,
  } = settings;

  const body = (
    <Tabs
      value={activeTab}
      onValueChange={(value) => setActiveTab(value as SettingsTabDef["id"])}
      className="min-h-0 flex-1 flex-col"
    >
      <TabsList className="scrollbar-hide w-full shrink-0 justify-start overflow-x-auto">
        {settingsTabs.map((tab) => (
          <TabsTrigger key={tab.id} value={tab.id}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="general" className={scrollableTab}>
        <GeneralTab
          name={name}
          onNameChange={updateName}
          onNameBlur={saveName}
          nameError={nameError}
          avatarUrl={avatarUrl}
          onAvatarChange={updateAvatar}
          onAvatarRemove={removeAvatar}
          avatarError={avatarError}
          liveSandbox={liveSandbox}
          onLiveSandboxChange={updateLiveSandbox}
          liveSandboxError={liveSandboxError}
        />
      </TabsContent>

      <TabsContent value="notifications" className={scrollableTab}>
        <NotificationsTab notifPrefs={notifPrefs} onToggle={toggleNotif} />
      </TabsContent>

      <TabsContent value="preferences" className={scrollableTab}>
        <PreferencesTab
          theme={theme}
          onThemeChange={setTheme}
          density={density}
          onDensityChange={setDensity}
          accent={accent}
          onAccentChange={setAccent}
        />
      </TabsContent>

      <TabsContent value="security" className={scrollableTab}>
        <SecurityTab />
      </TabsContent>

      <TabsContent value="account" className={scrollableTab}>
        <AccountTab />
      </TabsContent>
    </Tabs>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          className="scrollbar-hide inset-0 h-screen w-screen max-w-none overflow-y-auto rounded-none border-0 p-0 data-[side=bottom]:inset-0 data-[side=bottom]:h-screen data-[side=bottom]:border-t-0"
        >
          <SheetHeader className="border-border border-b">
            <SheetTitle>Settings</SheetTitle>
          </SheetHeader>
          <div className="px-4 pb-6">{body}</div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="flex h-[min(560px,80vh)] flex-col gap-3 sm:max-w-lg">
        <DialogHeader className="border-border shrink-0 border-b pb-3">
          <DialogTitle>Settings</DialogTitle>
        </DialogHeader>
        {body}
      </DialogContent>
    </Dialog>
  );
}
