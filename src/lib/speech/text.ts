// Gets a chat reply ready to be read out loud.
// The reply is Markdown (**bold**, `code`, tables...), and a voice would read
// all those symbols. So we clean it first, then cut it into short pieces.

// Chrome stops reading very long text, so every piece is short
const MAX_CHUNK = 180;

export function cleanForSpeech(markdown: string): string {
  let text = markdown;

  // Code blocks are not nice to listen to: say they were skipped
  text = text.replace(/```[\s\S]*?```/g, "\nCode block skipped.\n");

  // ![picture](url) -> picture      [words](url) -> words
  text = text.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1");
  text = text.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");

  // HTML tags, and web addresses written out in full
  text = text.replace(/<[^>]+>/g, " ");
  // (a full stop right after the address is kept)
  text = text.replace(/https?:\/\/[^\s)]*[^\s).,;:!?]/g, "link");

  // Emoji
  text = text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "");

  const lines: string[] = [];

  for (const rawLine of text.split("\n")) {
    let line = rawLine.trim();

    // Lines like --- or | --- | --- | are decoration
    if (/^[\s|:*_-]+$/.test(line)) continue;

    // Table row: | a | b | -> a, b
    if (line.startsWith("|")) {
      line = line.replace(/^\||\|$/g, "").replace(/\s*\|\s*/g, ", ");
    }

    line = line
      .replace(/^#{1,6}\s+/, "") // # Heading
      .replace(/^>\s?/, "") // > quote
      .replace(/^([-*+]|\d+[.)])\s+/, "") // - bullet, 1. number
      .replace(/(\*\*|__)(.*?)\1/g, "$2") // **bold**
      .replace(/\*([^*]+)\*/g, "$1") // *italic*
      .replace(/(^|\s)_([^_]+)_(?=\s|[.,!?]|$)/g, "$1$2") // _italic_
      .replace(/~~(.*?)~~/g, "$1") // ~~strike~~
      .replace(/`([^`]*)`/g, "$1") // `code`
      .replace(/\s+/g, " ")
      .trim();

    if (!line) continue;

    // Make sure every line ends with a stop, so the voice pauses between lines
    if (!/[.!?।:;,]$/.test(line)) line += ".";
    lines.push(line);
  }

  return lines.join("\n");
}

// Hindi text (Devanagari letters) needs a Hindi voice, so it is kept in its own pieces
export function isHindi(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

// Cuts text into short pieces, at the end of sentences when possible
export function splitIntoChunks(text: string): string[] {
  // A stop followed by a space ends a sentence ("3.5" stays in one piece).
  // "।" is the full stop in Hindi.
  const sentences = text
    .replace(/([.!?।])\s+/g, "$1\n")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    // A very long sentence is cut at commas, then at spaces
    for (const piece of cutLong(sentence)) {
      const tooLong = current.length + piece.length + 1 > MAX_CHUNK;
      const languageChanged = current !== "" && isHindi(current) !== isHindi(piece);
      if (current && (tooLong || languageChanged)) {
        chunks.push(current);
        current = piece;
      } else {
        current = current ? `${current} ${piece}` : piece;
      }
    }
  }
  if (current) chunks.push(current);

  return chunks;
}

function cutLong(sentence: string): string[] {
  if (sentence.length <= MAX_CHUNK) return [sentence];

  const pieces: string[] = [];
  let current = "";

  for (const part of sentence.split(/\s+/)) {
    if (current && current.length + part.length + 1 > MAX_CHUNK) {
      pieces.push(current);
      current = part;
    } else {
      current = current ? `${current} ${part}` : part;
    }
  }
  if (current) pieces.push(current);

  return pieces;
}
