import { sendEmail } from "@/lib/email/client";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HOUR = 60 * 60 * 1000;
// Per server instance, so it only slows down simple abuse
const sent = new Map<string, number[]>();

const fail = (error: string, status: number) => Response.json({ error }, { status });
const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const name = text(body?.name);
  const email = text(body?.email);
  const message = text(body?.message);

  if (!name || !message || !EMAIL.test(email)) {
    return fail("Please enter your name, a valid email and a message.", 400);
  }
  if (name.length > 100 || email.length > 200 || message.length > 5000) {
    return fail("That is too long. Please keep the message under 5,000 characters.", 400);
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const recent = (sent.get(ip) ?? []).filter((time) => Date.now() - time < HOUR);
  if (recent.length >= 5) return fail("Too many messages. Please try again later.", 429);
  sent.set(ip, [...recent, Date.now()]);

  const to = process.env.CONTACT_TO || process.env.GMAIL_USER;
  if (!to) return fail("The contact form is not set up yet.", 503);

  const full = `From: ${name} <${email}>\n\n${message}`;
  const html = full.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  try {
    await sendEmail(
      to,
      `Mindrel contact: ${name}`,
      `<pre style="white-space:pre-wrap">${html}</pre>`,
      full,
      email,
    );
  } catch (error) {
    console.error("Contact email failed", error);
    return fail("Could not send your message. Please try again later.", 502);
  }
  return Response.json({ ok: true });
}
