"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  ErrorScreen,
  ErrorActions,
  LinkButton,
  ActionButton,
} from "@/components/errors/ErrorScreen";
import { ErrorId } from "@/components/errors/ErrorId";
import { serverErrorCopy } from "@/lib/data";

interface ServerErrorScreenProps {
  error: Error & { digest?: string };
  /** Next.js gives us this. Calling it tries to render the page again. */
  reset: () => void;
}

// The 500 page. Used by error.tsx and global-error.tsx.
export function ServerErrorScreen({ error, reset }: ServerErrorScreenProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorScreen variant="broken" title={serverErrorCopy.title} text={serverErrorCopy.text}>
      {error.digest && <ErrorId id={error.digest} />}

      <ErrorActions>
        <ActionButton onClick={reset}>{serverErrorCopy.retryLabel}</ActionButton>
        <LinkButton href="/" variant="outline">
          {serverErrorCopy.homeLabel}
        </LinkButton>
      </ErrorActions>

      <p className="text-sub mt-6 text-sm">
        {serverErrorCopy.helpBefore}{" "}
        <Link
          href={serverErrorCopy.helpLink.href}
          className="text-foreground underline underline-offset-3"
        >
          {serverErrorCopy.helpLink.label}
        </Link>
        .
      </p>
    </ErrorScreen>
  );
}
