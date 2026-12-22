// Gemini puts a "thoughtSignature" on its tool calls and refuses the next request (400) if it is not
// sent back. AgentKit (0.13.2) drops it when it reads the answer, so we keep it here and add it again.
//
//   remember(raw)  after each answer: save the signatures
//   restore(body)  before each request: put them back

type Part = {
  text?: string;
  functionCall?: { name: string; args?: unknown };
  functionResponse?: unknown;
  thoughtSignature?: string;
};
type Content = { role: string; parts: Part[] };

const keyOf = (call: NonNullable<Part["functionCall"]>) => JSON.stringify([call.name, call.args]);

export function createSignatureStore() {
  // The same call can happen more than once, so each key keeps a list, in the order they were made.
  // An entry is undefined when that call had no signature (only the first of several parallel calls has one).
  const saved = new Map<string, (string | undefined)[]>();

  return {
    remember(raw: string) {
      const response = JSON.parse(raw) as { candidates?: { content?: Content }[] };
      for (const candidate of response.candidates ?? []) {
        for (const part of candidate.content?.parts ?? []) {
          if (!part.functionCall) continue;
          const key = keyOf(part.functionCall);
          saved.set(key, [...(saved.get(key) ?? []), part.thoughtSignature]);
        }
      }
    },

    restore(body: { contents: Content[] }) {
      const used = new Map<string, number>();
      const merged: Content[] = [];

      for (const content of body.contents) {
        for (const part of content.parts) {
          if (!part.functionCall) continue;
          const key = keyOf(part.functionCall);
          const n = used.get(key) ?? 0;
          used.set(key, n + 1);
          const signature = saved.get(key)?.[n];
          if (signature) part.thoughtSignature = signature;
        }

        // AgentKit sends every call and every result as its own turn. Gemini wants calls made
        // together to stay in ONE model turn, followed by their results in ONE user turn.
        const last = merged.at(-1);
        const sameTurn =
          last &&
          last.role === content.role &&
          (content.role === "model" ||
            (last.parts.every((p) => p.functionResponse) &&
              content.parts.every((p) => p.functionResponse)));

        if (sameTurn) last.parts.push(...content.parts);
        else merged.push({ role: content.role, parts: [...content.parts] });
      }

      body.contents = merged;
    },
  };
}
