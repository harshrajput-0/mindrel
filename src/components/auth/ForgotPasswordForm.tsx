"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthCard } from "@/components/auth/AuthCard";
import { useForgotPasswordForm } from "@/hooks/useForgotPasswordForm";

export function ForgotPasswordForm() {
    const { email, updateEmail, status, error, canSubmit, handleSubmit } = useForgotPasswordForm();

    return (
        <AuthCard
            title="Reset your password"
            subtitle="We'll email you a reset link"
            footer={{ prompt: "Remembered it?", linkLabel: "Log in", href: "/login" }}
            success={status === "success"}
            successTitle="Check your email"
            successMessage="If an account exists for that address, a reset link is on its way."
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5" noValidate>
                <div>
                    <Label htmlFor="email" className="text-sub mb-1.5 block text-[12.5px] font-normal">
                        Email
                    </Label>
                    <Input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={updateEmail}
                        className="h-auto rounded-lg py-2.5 text-sm"
                    />
                </div>
                <Button type="submit" disabled={!canSubmit} className="h-auto w-full rounded-lg py-2.5 text-sm">
                    {status === "submitting" ? "Sending…" : "Send reset link"}
                </Button>
                {error && <p role="alert" className="text-[12.5px] text-red-500">{error}</p>}
            </form>
        </AuthCard>
    );
}