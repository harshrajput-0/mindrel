import type { ProjectKind } from "@/lib/kind";
import { STARTER_FILES as NEXT_STARTER_FILES } from "@/lib/nextjs-starter";

// The files every new project starts with, for each kind.
// (The Next.js starter is big, so it lives in nextjs-starter.ts.)

const STATIC_STARTER_FILES: Record<string, string> = {
  "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>My site</title>
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.3.5"></script>
    <style type="text/tailwindcss">
      /* custom CSS, keyframes or @theme tokens go here */
    </style>
  </head>
  <body class="bg-white text-gray-900">
    <main class="p-6">
      <h1 class="text-2xl font-bold">Hello</h1>
    </main>
    <script>
      // Your JavaScript goes here
    </script>
  </body>
</html>
`,
};

const REACT_STARTER_FILES: Record<string, string> = {
  "App.jsx": `export default function App() {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">Hello</h1>
    </main>
  );
}
`,
};

// Express backend: a tiny server that also serves the small frontend in public/
const EXPRESS_STARTER_FILES: Record<string, string> = {
  "package.json": `{
  "name": "backend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "start": "node server.js",
    "dev": "node --watch server.js"
  },
  "dependencies": {
    "express": "^4.22.0"
  }
}
`,
  "server.js": `const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Read JSON bodies and serve the files in the public folder
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log("Server running at http://localhost:" + PORT);
});
`,
  "public/index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Backend</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <main>
      <h1>Backend is running</h1>
    </main>
    <script src="script.js"></script>
  </body>
</html>
`,
  "public/style.css": `body {
  margin: 0;
  font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
}
`,
  "public/script.js": `// The frontend JavaScript goes here
`,
  ".env.example": `PORT=3000
`,
};

export function getStarterFiles(kind: ProjectKind): Record<string, string> {
  if (kind === "static") return STATIC_STARTER_FILES;
  if (kind === "react") return REACT_STARTER_FILES;
  if (kind === "express") return EXPRESS_STARTER_FILES;
  return NEXT_STARTER_FILES;
}
