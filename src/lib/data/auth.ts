interface AuthFooterLink {
  prompt: string;
  linkLabel: string;
  href: string;
}

// Text on the side panel of the auth pages. Some screens switch to a different line.
export const authPitches = {
  default: {
    title: "Describe it. Mindrel plans it, builds it, shows it live.",
    text: "One chat for questions, code and full working previews, with every step visible as it happens.",
  },
  sent: {
    title: "One last step before you start.",
    text: "Confirm your email and your account is ready. Your chats and builds will be waiting.",
  },
  verified: {
    title: "You’re in.",
    text: "Describe what you want and Mindrel plans it, builds it and shows it live.",
  },
  expired: {
    title: "Links don’t last forever.",
    text: "They expire to keep your account safe. Grab a fresh one and you’re done in a moment.",
  },
};

export type AuthPitchKey = keyof typeof authPitches;

export const loginCopy = {
  title: "Welcome back",
  subtitle: "Log in to pick up your chats where you left them.",
  submitLabel: "Log in",
  submittingLabel: "Logging in…",
  redirectingLabel: "Redirecting…",
  forgotLabel: "Forgot password?",
  unverifiedText: "Your email isn’t verified yet. Click the link we sent to",
  footer: {
    prompt: "New to Mindrel?",
    linkLabel: "Create an account",
    href: "/register",
  } satisfies AuthFooterLink,
};

export const registerCopy = {
  title: "Create your account",
  subtitle: "Free to use. No card required.",
  submitLabel: "Create account",
  submittingLabel: "Creating account…",
  agreementBefore: "By creating an account, you agree to the",
  terms: { label: "Terms of Service", href: "/terms" },
  agreementAnd: "and",
  privacy: { label: "Privacy Policy", href: "/privacy" },
  sentText: "We sent a verification link to",
  sentTextEnd: "Click it to finish setting up your account.",
  footer: {
    prompt: "Already have an account?",
    linkLabel: "Log in",
    href: "/login",
  } satisfies AuthFooterLink,
};

export const forgotCopy = {
  title: "Forgot your password?",
  subtitle: "Enter your email and we’ll send you a link to reset it.",
  submitLabel: "Send reset link",
  submittingLabel: "Sending…",
  sentTextBefore: "If an account exists for",
  sentTextAfter: "a reset link is on its way.",
  footer: {
    prompt: "Remembered it?",
    linkLabel: "Log in",
    href: "/login",
  } satisfies AuthFooterLink,
};

export const resetCopy = {
  title: "Set a new password",
  subtitle: "Choose something you haven’t used here before.",
  submitLabel: "Update password",
  submittingLabel: "Updating…",
  successTitle: "Password updated",
  successText: "Your password has been changed. Log in with your new password.",
  loginLabel: "Log in",
  invalidTitle: "This link isn’t valid",
  invalidText:
    "The reset link is missing, already used or has expired. Request a new one and try again.",
  requestLabel: "Request a new link",
};

// The "Check your email" screen (after sign-up, after "forgot password", and for unverified logins)
export const checkEmailCopy = {
  title: "Check your email",
  hint: "Didn’t get it? Check your spam folder or",
  resendLabel: "resend the link",
  resendingLabel: "Sending…",
  resendNotice: "A new link is on its way.",
  backLabel: "Back to log in",
};

// /verify-email: where the link in the verification email lands
export const verifyCopy = {
  verifiedTitle: "Email verified",
  verifiedTextBefore: "Thanks for confirming",
  verifiedTextAfter: "Your account is ready to use.",
  continueLabel: "Continue to Mindrel",
  verifiedNote: "You can close the tab you registered in. This one is all you need.",
  expiredTitle: "This link has expired",
  invalidTitle: "This link isn’t valid",
  problemText:
    "Verification links only work once, and only for a limited time. Enter your email and we’ll send a new one.",
  submitLabel: "Send a new link",
  submittingLabel: "Sending…",
  sentTextBefore: "We sent a new link to",
  sentTextAfter: "Click it to finish setting up your account.",
};

export const oauthLabel = "Continue with Google";
