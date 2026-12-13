// Sends an audio file to /api/transcribe and gives back the words (browser side)
export async function transcribeFile(file: File, signal?: AbortSignal): Promise<string> {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch("/api/transcribe", { method: "POST", body: form, signal });
  const raw = await res.text();

  let data: { text?: string; error?: string } | null = null;
  try {
    data = JSON.parse(raw);
  } catch {}

  if (!res.ok) {
    throw new Error(
      `Could not transcribe: ${data?.error ?? (raw.slice(0, 200) || `error ${res.status}`)}`,
    );
  }
  return data?.text ?? "";
}
