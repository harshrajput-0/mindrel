// Text for the error pages: 404, 500, 403 and "session expired" (401).

export const notFoundCopy = {
  title: "This page doesn’t exist",
  text: "The link may be mistyped, or the page was moved or deleted. Your chats are safe.",
  primaryLabel: "Go to chat",
  secondaryLabel: "Back to home",
};

export const serverErrorCopy = {
  title: "Something went wrong on our side",
  text: "An unexpected error stopped this page from loading. It isn’t you, and your chats are safe. Try again in a moment.",
  retryLabel: "Try again",
  homeLabel: "Back to home",
  idLabel: "Error ID",
  copyLabel: "Copy",
  copiedLabel: "Copied",
  helpBefore: "Still stuck? Share the error ID through the",
  helpLink: { label: "contact page", href: "/contact" },
};

export const forbiddenCopy = {
  title: "You don’t have access to this page",
  text: "Your account doesn’t have permission to view this. If you think that’s a mistake, ask the owner to give you access.",
  accountLabel: "Logged in as",
  primaryLabel: "Go to chat",
  switchLabel: "Switch account",
  switchingLabel: "Logging out…",
};

export const sessionExpiredCopy = {
  title: "Your session expired",
  subtitle:
    "For your security, you were logged out after a while away. Log in again to pick up where you left off. Your chats are saved.",
};
