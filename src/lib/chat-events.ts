export interface SourceLink {
  title: string;
  url: string;
}

// What the server sends to the browser while a reply is streaming.
export type ChatEvent =
  | { type: "mode"; mode: "chat" }
  | { type: "mode"; mode: "build"; runId: string }
  | { type: "search"; query: string; kind: "search" | "read" } // searching the web, or reading a pasted link
  | { type: "sources"; sources: SourceLink[] } // pages the answer is based on
  | { type: "thought"; text: string }
  | { type: "text"; text: string }
  | { type: "error"; message: string };

// Browser side: reads the stream and gives back one event at a time
export async function* readChatEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<ChatEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const messages = buffer.split("\n\n"); // events are separated by a blank line
    buffer = messages.pop() ?? "";

    for (const message of messages) {
      const line = message.trim();
      if (line.startsWith("data:")) {
        yield JSON.parse(line.slice(5).trim()) as ChatEvent;
      }
    }
  }
}
