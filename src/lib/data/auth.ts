interface AuthFooterLink {
  prompt: string;
  linkLabel: string;
  href: string;
}

export const loginCopy = {
  title: "Log in to Mindrel",
  subtitle: "Welcome back",
  submitLabel: "Log in",
  submittingLabel: "Logging in…",
  successTitle: "Logged in",
  successMessage: "This is a UI mockup — no account was actually created or signed into.",
  footer: {
    prompt: "Don't have an account?",
    linkLabel: "Sign up",
    href: "/register",
  } satisfies AuthFooterLink,
};

export const registerCopy = {
  title: "Create your account",
  subtitle: "Free to use, no card required",
  submitLabel: "Create account",
  submittingLabel: "Creating account…",
  successTitle: "Account created",
  successMessage: "This is a UI mockup — no account was actually created.",
  agreementNotice: "By creating an account, you agree to the Terms of Service and Privacy Policy.",
  footer: {
    prompt: "Already have an account?",
    linkLabel: "Log in",
    href: "/login",
  } satisfies AuthFooterLink,
};

export const oauthLabel = "Continue with Google";
