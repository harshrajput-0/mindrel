"use client";

import { useRef, type ChangeEvent } from "react";
import { User2 } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface GeneralTabProps {
  name: string;
  onNameChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onNameBlur: () => void;
  nameError?: string | null;
  avatarUrl: string | null;
  onAvatarChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onAvatarRemove: () => void;
  avatarError?: string | null;
  liveSandbox: boolean;
  onLiveSandboxChange: (checked: boolean) => void;
  liveSandboxError?: string | null;
}

export function GeneralTab({
  name,
  onNameChange,
  onNameBlur,
  nameError,
  avatarUrl,
  onAvatarChange,
  onAvatarRemove,
  avatarError,
  liveSandbox,
  onLiveSandboxChange,
  liveSandboxError,
}: GeneralTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col gap-4 py-4">
      <div>
        <Label className="text-sub mb-1.5 block text-[12.5px] font-normal">Avatar</Label>
        <div className="flex items-center gap-3">
          <Avatar size="lg">
            {avatarUrl && <AvatarImage src={avatarUrl} alt={name} />}
            <AvatarFallback>
              <User2 className="h-5 w-5" />
            </AvatarFallback>
          </Avatar>

          <div className="flex flex-col gap-1">
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                Upload image
              </Button>
              {avatarUrl && (
                <Button type="button" variant="ghost" size="sm" onClick={onAvatarRemove}>
                  Remove
                </Button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={onAvatarChange}
              className="hidden"
            />
            {avatarError ? (
              <p className="text-destructive text-[12.5px]">{avatarError}</p>
            ) : (
              <p className="text-sub text-[12.5px]">PNG or JPG, up to 5MB.</p>
            )}
          </div>
        </div>
      </div>

      <div>
        <Label htmlFor="settings-name" className="text-sub mb-1.5 block text-[12.5px] font-normal">
          Display name
        </Label>
        <Input
          id="settings-name"
          value={name}
          onChange={onNameChange}
          onBlur={onNameBlur}
          className="h-auto rounded-lg py-2.5 text-sm"
        />
        {nameError && <p className="text-destructive mt-1 text-[12.5px]">{nameError}</p>}
      </div>

      <div>
        <Label className="text-sub mb-1.5 block text-[12.5px] font-normal">Language</Label>
        <div className="border-border bg-card text-foreground rounded-lg border px-3 py-2.5 text-sm">
          English (US)
        </div>
      </div>

      <div className="border-border flex items-center justify-between gap-4 border-t pt-4">
        <div>
          <Label htmlFor="settings-live-sandbox" className="text-foreground text-sm font-normal">
            Live sandbox
          </Label>
          <p className="text-sub text-xs">
            Run the app in a sandbox after each build so you can preview it and the AI can fix build
            errors. Slower.
          </p>
          {liveSandboxError && <p className="text-destructive mt-1 text-xs">{liveSandboxError}</p>}
        </div>
        <Switch
          id="settings-live-sandbox"
          checked={liveSandbox}
          onCheckedChange={onLiveSandboxChange}
        />
      </div>
    </div>
  );
}
