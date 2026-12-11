// Turns the files of a "React in the browser" app into a real Vite project.
// The agent only wrote App.jsx, components and (maybe) styles.css. This adds the
// files a real project needs around them. Files that already exist are never replaced,
// so doing it twice is safe (and a later "Try again" keeps any package that was added).

const PACKAGE_JSON = `{
  "name": "app",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "start": "vite preview --host 0.0.0.0 --port 3000 --strictPort",
    "preview": "vite preview"
  },
  "dependencies": {
    "lucide-react": "^0.383.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.3.0",
    "@vitejs/plugin-react": "^4.7.0",
    "tailwindcss": "^4.3.0",
    "vite": "^6.4.0"
  }
}
`;

const INDEX_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/main.jsx"></script>
  </body>
</html>
`;

const MAIN_JSX = `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
`;

// allowedHosts: true lets the sandbox address open the preview server
const VITE_CONFIG = `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { host: "0.0.0.0", port: 3000, allowedHosts: true },
  preview: { host: "0.0.0.0", port: 3000, allowedHosts: true },
});
`;

const GITIGNORE = `node_modules
dist
`;

export interface ViteProjectResult {
  files: Record<string, string>;
  added: string[]; // names of the files that were added or changed
}

export function toViteProject(files: Record<string, string>): ViteProjectResult {
  const out = { ...files };
  const added: string[] = [];

  const addIfMissing = (path: string, content: string) => {
    if (out[path] === undefined) {
      out[path] = content;
      added.push(path);
    }
  };

  addIfMissing("package.json", PACKAGE_JSON);
  addIfMissing("index.html", INDEX_HTML);
  addIfMissing("main.jsx", MAIN_JSX);
  addIfMissing("vite.config.js", VITE_CONFIG);
  addIfMissing(".gitignore", GITIGNORE);

  // Tailwind 4 starts from one import line at the top of the CSS
  const css = out["styles.css"] ?? "";
  if (!/@import\s+["']tailwindcss["']/.test(css)) {
    out["styles.css"] = `@import "tailwindcss";\n\n${css}`;
    added.push("styles.css");
  }

  return { files: out, added };
}
