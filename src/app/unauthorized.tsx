import { Clock } from "lucide-react";
import { AuthFrame } from "@/components/auth/AuthFrame";
import { LoginForm } from "@/components/auth/LoginForm";
import { sessionExpiredCopy } from "@/lib/data";

// 401. Shown when server code calls unauthorized() (nobody is logged in, or the session ran out).
// It is the normal login form with a different heading.
export default function Unauthorized() {
  return (
    <AuthFrame>
      <LoginForm
        title={sessionExpiredCopy.title}
        subtitle={sessionExpiredCopy.subtitle}
        icon={<Clock className="h-6 w-6" />}
        showFooter={false}
      />
    </AuthFrame>
  );
}
