// The "/build" command. Safe for the browser and the server (no server-only imports).
//   "/build make a todo app"  ->  { isBuild: true, prompt: "make a todo app" }
//   "make a todo app"         ->  { isBuild: false, prompt: "make a todo app" }
const BUILD_COMMAND = /^\s*\/build\b\s*/i;

export function parseBuildCommand(text: string): { isBuild: boolean; prompt: string } {
  const match = text.match(BUILD_COMMAND);
  if (!match) return { isBuild: false, prompt: text };
  return { isBuild: true, prompt: text.slice(match[0].length).trim() };
}
