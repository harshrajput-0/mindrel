import { sendEmail } from "./client";
import { renderEmail, renderEmailText, type EmailContent } from "./layout";

export async function sendResetPasswordEmail(to: string, url: string) {
  const content: EmailContent = {
    preheader: "Use this link to choose a new Mindrel password. It expires in 1 hour.",
    heading: "Reset your password",
    paragraphs: [
      "We got a request to reset the password for your Mindrel account. Use the button below to choose a new one.",
      "This link expires in 1 hour.",
    ],
    button: { label: "Reset password", url },
    footnote: "If you didn't ask for this, you can ignore this email. Your password won't change.",
  };
  await sendEmail(
    to,
    "Reset your Mindrel password",
    renderEmail(content),
    renderEmailText(content),
  );
}
