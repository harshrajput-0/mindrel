// src/app/(auth)/reset-password/page.tsx
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Reset password", robots: { index: false } };

// useSearchParams() needs a Suspense boundary (same reason as other dynamic reads in this app)
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
