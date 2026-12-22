import "server-only";

import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export const EMAIL_FROM = process.env.EMAIL_FROM ?? `Mindrel <${process.env.GMAIL_USER}>`;

export async function sendEmail(
  to: string,
  subject: string,
  html: string,
  text?: string,
  replyTo?: string,
) {
  await transporter.sendMail({ from: EMAIL_FROM, to, subject, html, text, replyTo });
}
