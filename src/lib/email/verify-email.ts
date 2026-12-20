import { sendEmail } from "./client";
import { renderEmail, renderEmailText, type EmailContent } from "./layout";

export async function sendVerifyEmail(to: string, url: string) {
  const content: EmailContent = {
    preheader: "Confirm your email address to finish setting up Mindrel.",
    heading: "Confirm your email",
    paragraphs: [
      "Thanks for signing up for Mindrel. Confirm your email address to finish setting up your account.",
    ],
    button: { label: "Verify email", url },
    footnote: "If you didn't create a Mindrel account, you can safely ignore this email.",
  };
  await sendEmail(
    to,
    "Verify your email - Mindrel",
    renderEmail(content),
    renderEmailText(content),
  );
}
