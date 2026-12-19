import { sendEmail } from "./client";

export async function sendVerifyEmail(to: string, url: string) {
  await sendEmail(
    to,
    "Verify your email - Mindrel",
    `<p>Click below to verify your email address.</p>
     <p><a href="${url}">Verify email</a></p>`,
  );
}
