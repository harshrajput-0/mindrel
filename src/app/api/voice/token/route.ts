import { GoogleGenAI } from "@google/genai";
import { getOwnerId } from "@/lib/db/owner";

// A live conversation connects from the BROWSER straight to Gemini (a WebSocket cannot
// run through this kind of server). The browser must not get your API key, so it gets
// a token instead: it works one time, must be used within a minute, and expires after 30 minutes.

// At most this many tokens per minute from one address (it protects your free quota)
const LIMIT_PER_MINUTE = 20;
const recent = new Map<string, number[]>();

function tooMany(address: string): boolean {
  const now = Date.now();
  const times = (recent.get(address) ?? []).filter((time) => now - time < 60_000);
  times.push(now);
  recent.set(address, times);
  return times.length > LIMIT_PER_MINUTE;
}

export async function POST(req: Request) {
  if (!(await getOwnerId())) {
    return Response.json({ error: "Please log in." }, { status: 401 });
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return Response.json({ error: "GEMINI_API_KEY is missing on the server." }, { status: 500 });
  }

  const address = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (tooMany(address)) {
    return Response.json(
      { error: "Too many requests. Wait a minute and try again." },
      { status: 429 },
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey: key, httpOptions: { apiVersion: "v1alpha" } });
    const now = Date.now();

    const token = await ai.authTokens.create({
      config: {
        uses: 1,
        expireTime: new Date(now + 30 * 60_000).toISOString(), // the call can last up to 30 minutes
        newSessionExpireTime: new Date(now + 60_000).toISOString(), // it must be used within a minute
      },
    });

    if (!token.name) throw new Error("Google did not return a token.");
    return Response.json({ token: token.name });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not create a voice token.";
    return Response.json({ error: message }, { status: 502 });
  }
}
