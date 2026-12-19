// src/app/(auth)/reset-password/page.tsx
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

// useSearchParams() needs a Suspense boundary (same reason as other dynamic reads in this app)
export default function ResetPasswordPage() {
    return (
        <Suspense fallback={null}>
            <ResetPasswordForm />
        </Suspense>
    );
}