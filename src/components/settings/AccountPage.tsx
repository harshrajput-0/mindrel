"use client";

import { cn } from "@/lib/utils";
import type { useSettings } from "@/hooks/useSettings";
import { GeneralTab } from "./GeneralTab";
// import { NotificationsTab } from "./NotificationsTab";
import { SecurityTab } from "./SecurityTab";
import { AccountTab } from "./AccountTab";

interface AccountPageProps {
  settings: ReturnType<typeof useSettings>;
}

// A small, uppercase, letter-spaced group label with a divider above it —
// this is what separates General / Notifications / Security / Account now
// that they live on one scrollable page instead of 4 separate tabs.
function SectionHeading({ children, first }: { children: string; first?: boolean }) {
  return (
    <h3
      className={cn(
        "text-sub border-border mb-5 border-t pt-9 text-[11px] font-semibold tracking-wider uppercase",
        first && "mt-0 border-t-0 pt-0",
      )}
    >
      {children}
    </h3>
  );
}

export function AccountPage({ settings }: AccountPageProps) {
  const {
    name,
    updateName,
    saveName,
    nameError,
    avatarUrl,
    updateAvatar,
    removeAvatar,
    avatarError,
    liveSandbox,
    updateLiveSandbox,
    liveSandboxError,
    // notifPrefs,
    // toggleNotif,
  } = settings;

  return (
    <div className="flex flex-col">
      <SectionHeading first>General</SectionHeading>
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

      {/* <SectionHeading>Notifications</SectionHeading> */}
      {/* <NotificationsTab notifPrefs={notifPrefs} onToggle={toggleNotif} /> */}

      <SectionHeading>Security</SectionHeading>
      <SecurityTab />

      <SectionHeading>Account</SectionHeading>
      <AccountTab />
    </div>
  );
}
