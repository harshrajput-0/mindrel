import { Suspense } from "react";
import { ErrorScreen, ErrorActions, LinkButton } from "@/components/errors/ErrorScreen";
import { MissingPath } from "@/components/errors/MissingPath";
import { notFoundCopy } from "@/lib/data";

// 404. Next.js shows this for any unknown address, and when code calls notFound().
export default function NotFound() {
  return (
    <ErrorScreen variant="lost" title={notFoundCopy.title} text={notFoundCopy.text}>
      <Suspense fallback={null}>
        <MissingPath />
      </Suspense>

      <ErrorActions>
        <LinkButton href="/chat">{notFoundCopy.primaryLabel}</LinkButton>
        <LinkButton href="/" variant="outline">
          {notFoundCopy.secondaryLabel}
        </LinkButton>
      </ErrorActions>
    </ErrorScreen>
  );
}
