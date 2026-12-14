// Turns what Google says when a live conversation fails into a message that says what to do.

const QUOTA = /429|quota|resource_exhausted|exhausted|rate limit|too many requests/i;
const CONNECT_TIMEOUT = /connection timed out/i;
const SESSION_LIMIT =
  /duration|time limit|session.*(expired|limit|ended)|expired|deadline|maximum/i;
const REFUSED = /401|403|api key|api_key|permission|unauthorized|forbidden|token/i;
const OVERLOADED = /503|overload|unavailable|high demand/i;
const NETWORK = /fetch failed|failed to fetch|network|econn|enotfound|eai_again|websocket/i;

export const QUOTA_MESSAGE =
  "You have reached the free limit for live conversations. Wait a few minutes and try again " +
  "(if you used up the daily limit, it comes back tomorrow).";

export const NETWORK_MESSAGE =
  "Could not reach Google. Check your internet connection and try again.";

// One reason -> a friendly sentence, or null if it is not one we know
export function explainLiveReason(reason: string): string | null {
  if (QUOTA.test(reason)) return QUOTA_MESSAGE;
  if (CONNECT_TIMEOUT.test(reason)) {
    return "The connection took too long. Check your internet connection and try again.";
  }
  if (SESSION_LIMIT.test(reason)) {
    return "This conversation reached its time limit and ended. Start a new one to keep talking.";
  }
  if (REFUSED.test(reason)) {
    return "Google refused the connection. Check that GEMINI_API_KEY is correct on the server.";
  }
  if (OVERLOADED.test(reason)) {
    return "Live conversations are overloaded right now. Try again in a minute.";
  }
  if (NETWORK.test(reason)) return NETWORK_MESSAGE;
  return null;
}

// The call could not start: every model failed, each for its own reason.
// If they all failed for the same understandable reason, say that. If not, list them
// (the model names matter then: one of them may be misspelled).
export function explainStartFailure(failures: { label: string; reason: string }[]): string {
  const start = "Could not start the live conversation.";
  if (failures.length === 0) return start;

  const friendly = failures.map((f) => explainLiveReason(f.reason));
  const first = friendly[0];
  if (first && friendly.every((message) => message === first)) return `${start} ${first}`;

  const lines = failures.map((f) => {
    const reason = f.reason.length > 140 ? `${f.reason.slice(0, 140)}…` : f.reason;
    return `${f.label}: ${reason}`;
  });
  return `${start} ${lines.join(" · ")}`;
}

// The call was going and then the connection closed for good
export function explainCallEnded(reason: string): string {
  const friendly = reason ? explainLiveReason(reason) : null;
  if (friendly) return friendly;
  return reason
    ? `The conversation ended: ${reason}`
    : "The conversation ended unexpectedly. Start a new one.";
}
