import { getSession } from "@/lib/auth/session";
import { forbiddenCopy } from "@/lib/data";

// "Logged in as you@example.com". Renders nothing when nobody is logged in.
// It reads the session, so use it inside <Suspense>.
export async function CurrentAccount() {
  const session = await getSession();
  if (!session) return null;

  const { email } = session.user;

  return (
    <div className="border-border bg-panel mt-6 flex max-w-sm items-center gap-3 rounded-xl border p-3">
      <div className="bg-primary text-primary-foreground font-heading flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
        {email.charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0">
        <p className="text-sub text-xs">{forbiddenCopy.accountLabel}</p>
        <p className="text-sm font-medium [overflow-wrap:anywhere]">{email}</p>
      </div>
    </div>
  );
}
