import { Suspense } from "react";
import { Clock } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";
import { sessionExpiredCopy } from "@/lib/data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to your Mindrel account.",
  alternates: { canonical: "/login" },
};

type SearchParams = Promise<{ expired?: string }>;

export default function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  // cacheComponents: reading searchParams must be inside Suspense
  return (
    <Suspense fallback={<LoginForm />}>
      <Login searchParams={searchParams} />
    </Suspense>
  );
}

async function Login({ searchParams }: { searchParams: SearchParams }) {
  const { expired } = await searchParams;
  if (!expired) return <LoginForm />;

  return (
    <LoginForm
      title={sessionExpiredCopy.title}
      subtitle={sessionExpiredCopy.subtitle}
      icon={<Clock className="h-6 w-6" />}
    />
  );
}
