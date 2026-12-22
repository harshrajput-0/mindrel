import type { NotifPrefs, SettingsTabDef } from "@/lib/types";

export const settingsTabs: SettingsTabDef[] = [
  { id: "account", label: "Account" },
  { id: "appearance", label: "Appearance" },
  // Billing is not built yet
  // { id: "billing", label: "Billing" },
];

export const notifRows: {
  key: keyof NotifPrefs;
  label: string;
  description: string;
}[] = [
  { key: "email", label: "Email updates", description: "Replies and weekly digest" },
  { key: "sound", label: "Sound effects", description: "Play a sound on new replies" },
];

export const accentSwatches = ["#000000", "#0070F3", "#4F9D69", "#7928CA"];

export const accountCopy = {
  signedInAs: "jordan@cocreate.studio",
  upgradeLabel: "Upgrade plan",
  logoutLabel: "Log out",
};

export const securityCopy = {
  methodsTitle: "Sign-in methods",
  emailMethod: "Email and password",
  googleMethod: "Google",
  passwordTitle: "Password",

  changeTitle: "Change your password",
  changeHint: "Use something strong that you don’t use anywhere else.",
  changeButton: "Change password",

  noPasswordTitle: "No password yet",
  noPasswordHint: "You sign in with Google. Add a password to also log in with your email.",
  setButton: "Set a password",
  sendingLabel: "Sending…",
  setSentBefore: "We emailed",
  setSentAfter: "a link to set your password. It opens a page where you choose one.",

  currentLabel: "Current password",
  forgotLabel: "Forgot it?",
  newLabel: "New password",
  confirmLabel: "Confirm new password",
  logoutOthersLabel: "Log me out of other devices",
  logoutOthersHint: "Anyone signed in elsewhere will need to log in again.",
  cancelLabel: "Cancel",
  saveLabel: "Update password",
  savingLabel: "Updating…",
  successTitle: "Password updated",
  successOthers: "Other devices were logged out.",
};

export const billingCopy = {
  planTitle: "Current plan",
  planName: "Free",
  planHint: "Up to 10 builds / month",
  upgradeLabel: "Upgrade",

  paymentTitle: "Payment method",
  noCardTitle: "No card on file",
  noCardHint: "Add a card to upgrade or avoid interruption",
  addCardLabel: "Add card",

  historyTitle: "Billing history",
  historyEmpty: "No invoices yet.",
};

export const deleteCopy = {
  zoneTitle: "Delete account",
  zoneHint: "Permanently delete your account and everything in it. This can’t be undone.",
  openLabel: "Delete account…",

  dialogTitle: "Delete your account?",
  listIntro: "This permanently deletes:",
  items: [
    "Your chats and messages",
    "Your builds, files and live previews",
    "Your profile and settings",
  ],
  warning: "You won’t be able to get any of this back.",

  passwordLabel: "Your password",
  confirmWord: "DELETE",
  typeBefore: "Type",
  typeAfter: "to confirm",
  googleNote:
    "You signed in with Google, so there’s no password to enter. For your security, this only works if you logged in recently. If it doesn’t, log out, log in again and retry.",

  cancelLabel: "Cancel",
  confirmLabel: "Delete my account",
  deletingLabel: "Deleting…",
  staleLoginError:
    "For your security, log out and log in again, then try deleting your account once more.",

  doneTitle: "Account deleted",
  doneText: "Your account and everything in it have been deleted. We’re sorry to see you go.",
  closeLabel: "Close",
};
