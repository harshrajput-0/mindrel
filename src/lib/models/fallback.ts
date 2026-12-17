// "Try the first model. If it is busy or broken, try the next one."
// Used for the voice models, which the user does not pick.

// Errors where trying another model makes sense (busy, over the free limit, model not found).
// Other errors (like a bad request) would fail on every model, so we stop right away.
const TRY_NEXT = /429|500|502|503|504|404|quota|rate|overload|unavailable|not found|not supported/i;

// Decide whether an error should trigger a fallback
export function shouldTryNext(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  return TRY_NEXT.test(message);
}

export async function tryInOrder<M, R>(
  models: readonly M[],
  run: (model: M) => Promise<R>,
  canTryNext: (err: unknown) => boolean = shouldTryNext, // decides if the next model is tried after an error
): Promise<{ result: R; used: M }> {
  let lastError: unknown = new Error("No models to try.");

  for (const model of models) {
    try {
      return { result: await run(model), used: model };
    } catch (err) {
      lastError = err;
      if (!canTryNext(err)) throw err; // a different model would not help
    }
  }

  throw lastError; // every model failed
}
