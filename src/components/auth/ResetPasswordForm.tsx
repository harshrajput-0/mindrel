// src/components/auth/ResetPasswordForm.tsx
"use client";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AuthCard } from "@/components/auth/AuthCard";
import { PasswordField } from "@/components/auth/PasswordField";
import { useResetPasswordForm } from "@/hooks/useResetPasswordForm";
import { useState } from "react";

export function ResetPasswordForm() {
    const token = useSearchParams().get("token");
    const [visible, setVisible] = useState(false);
    const { password, updatePassword, status, error, canSubmit, handleSubmit } = useResetPasswordForm(token);

    return (
        <AuthCard
            title="Set a new password"
            subtitle="Choose something you haven't used before"
            footer={{ prompt: "", linkLabel: "Back to login", href: "/login" }}
            success={status === "success"}
            successTitle="Password updated"
            successMessage="You can now log in with your new password."
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5" noValidate>
                <PasswordField
                    id="password"
                    label="New password"
                    value={password}
                    visible={visible}
                    onChange={updatePassword}
                    onToggleVisibility={() => setVisible((v) => !v)}
                />
                <Button type="submit" disabled={!canSubmit} className="h-auto w-full rounded-lg py-2.5 text-sm">
                    {status === "submitting" ? "Updating…" : "Update password"}
                </Button>
                {error && <p role="alert" className="text-[12.5px] text-red-500">{error}</p>}
            </form>
        </AuthCard>
    );
}