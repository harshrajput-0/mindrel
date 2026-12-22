import { Suspense } from "react";
import { ErrorScreen, ErrorActions, LinkButton } from "@/components/errors/ErrorScreen";
import { CurrentAccount } from "@/components/errors/CurrentAccount";
import { SwitchAccountButton } from "@/components/errors/SwitchAccountButton";
import { forbiddenCopy } from "@/lib/data";

// 403. Shown when server code calls forbidden() (logged in, but not allowed to see this).
export default function Forbidden() {
  return (
    <ErrorScreen variant="wall" title={forbiddenCopy.title} text={forbiddenCopy.text}>
      <Suspense fallback={null}>
        <CurrentAccount />
      </Suspense>

      <ErrorActions>
        <LinkButton href="/chat">{forbiddenCopy.primaryLabel}</LinkButton>
        <SwitchAccountButton />
      </ErrorActions>
    </ErrorScreen>
  );
}
