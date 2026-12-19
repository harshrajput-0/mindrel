import { sendEmail } from "./client";

export async function sendResetPasswordEmail(to: string, url: string) {
  await sendEmail(
    to,
    "Reset your Mindrel password",
    `<p>Click below to set a new password. This link expires in 1 hour.</p>
     <p><a href="${url}">Reset password</a></p>
     <p>If you didn't request this, ignore this email.</p>`,
  );
}
