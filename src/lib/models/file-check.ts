// Checks files before they are sent: "can the chosen model read these?"
// The browser uses it to show a message; the server uses it again as a safety net.

import { FILE_KIND_LABELS, getFileKind } from "@/lib/chat";
import { MODELS, modelAccepts, modelsAccepting, type ModelId } from "./catalog";

// Converts an array into a natural-language list.
// ["Gemini", "Claude"] -> "Gemini or Claude"
function listWithOr(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} or ${items[items.length - 1]}`;
}

export function findFileProblem(
  files: { name: string; type: string }[],
  modelId: ModelId,
  usesCommand = false, // the message starts with /build or /research
): string | null {
  if (files.length === 0) return null;

  if (usesCommand) {
    return "Files only work in normal chat. Remove them, or send without /build or /research.";
  }

  for (const file of files) {
    const kind = getFileKind(file.name, file.type);

    // Check file kind
    if (!kind) {
      return `"${file.name}" is a kind of file Mindrel cannot read. You can attach images, PDFs, audio, video, Word/Excel/PowerPoint files, and text or code files.`;
    }

    // Check whether the model supports that file
    if (!modelAccepts(modelId, kind)) {
      // Finds models that support the current file type
      const others = modelsAccepting(kind).map((m) => m.label);

      const choose =
        others.length > 0
          ? `Choose ${listWithOr(others.slice(0, 3))} in the model menu, or remove "${file.name}".` // If any model supports it
          : `Remove "${file.name}" to send.`; // If no model supports
      return `${MODELS[modelId].label} cannot read ${FILE_KIND_LABELS[kind]}. ${choose}`;
    }
  }

  return null; // All files pass validation
}
