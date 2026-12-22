import { Suspense } from "react";
import { redirect } from "next/navigation";
import { EmailVerifiedScreen } from "@/components/auth/EmailVerifiedScreen";
import { ResendVerificationForm } from "@/components/auth/ResendVerificationForm";
import { getSession } from "@/lib/auth/session";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Verify email", robots: { index: false } };

type SearchParams = Promise<{ error?: string }>;

// The page itself is a static shell. The part that reads the URL and the session goes inside
// <Suspense>, because cacheComponents is on (same pattern as the share page).
export default function VerifyEmailPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent searchParams={searchParams} />
    </Suspense>
  );
}

// The link in the verification email goes through Better Auth first. Then it lands here:
//  - link worked  -> Better Auth has already signed the person in (autoSignInAfterVerification)
//  - link failed  -> we arrive with ?error=TOKEN_EXPIRED (or INVALID_TOKEN, ...)
async function VerifyEmailContent({ searchParams }: { searchParams: SearchParams }) {
  const { error } = await searchParams;

  if (error) {
    return <ResendVerificationForm reason={error === "TOKEN_EXPIRED" ? "expired" : "invalid"} />;
  }

  // No error and not verified means someone typed this address by hand
  const session = await getSession();
  if (!session?.user.emailVerified) redirect("/login");

  return <EmailVerifiedScreen email={session.user.email} />;
}
