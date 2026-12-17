// Asks our server for a one-time token to start a live conversation (browser)
export async function fetchLiveToken(): Promise<string> {
  const res = await fetch("/api/voice/token", { method: "POST" });
  const data = await res.json().catch(() => null);

  if (!res.ok || !data?.token) {
    throw new Error(data?.error ?? `Could not get a voice token (error ${res.status}).`);
  }
  return data.token as string;
}
