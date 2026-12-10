import { builtinModules } from "node:module";

const CODE_FILE = /\.(tsx?|jsx?|mjs|cjs)$/;

const IMPORT_PATTERNS = [
  /\b(?:import|export)\b[^;"'`]*?\bfrom\s*["']([^"'\n]+)["']/g,
  /\bimport\s*["']([^"'\n]+)["']/g,
  /\bimport\s*\(\s*["']([^"'\n]+)["']\s*\)/g,
  /\brequire\s*\(\s*["']([^"'\n]+)["']\s*\)/g,
];

const PROVIDED_BY_NEXT = new Set(["server-only", "client-only"]);

const VALID_PACKAGE_NAME = /^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;

const MAX_ADDED_PACKAGES = 20;

function packageNameOf(specifier: string): string {
  const parts = specifier.split("/");
  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

function isIgnored(specifier: string): boolean {
  if (specifier.startsWith(".") || specifier.startsWith("/")) return true; // relative or absolute path
  if (specifier.startsWith("@/") || specifier.startsWith("~/")) return true; // the "@/" alias
  if (specifier.startsWith("node:")) return true; // node builtin
  if (builtinModules.includes(specifier) || builtinModules.includes(specifier.split("/")[0])) {
    return true; // node builtin without the "node:" prefix (fs, path, fs/promises, ...)
  }
  return false;
}

// `files` is the path -> content map of the app. Returns the package names to add.
export function findMissingPackages(files: Record<string, string>): string[] {
  // Packages that package.json already lists
  const listed = new Set<string>();
  try {
    const pkg = JSON.parse(files["package.json"] ?? "{}");
    for (const key of [
      "dependencies",
      "devDependencies",
      "peerDependencies",
      "optionalDependencies",
    ]) {
      for (const name of Object.keys(pkg[key] ?? {})) listed.add(name);
    }
  } catch {
    return []; // package.json is broken. npm install will say so clearly.
  }

  const missing = new Set<string>();

  for (const [path, content] of Object.entries(files)) {
    if (!CODE_FILE.test(path)) continue;

    for (const pattern of IMPORT_PATTERNS) {
      for (const match of content.matchAll(pattern)) {
        const specifier = match[1].trim();
        if (isIgnored(specifier)) continue;

        const name = packageNameOf(specifier);
        if (PROVIDED_BY_NEXT.has(name) || listed.has(name)) continue;
        if (!VALID_PACKAGE_NAME.test(name)) continue;
        missing.add(name);
      }
    }
  }

  return [...missing].sort().slice(0, MAX_ADDED_PACKAGES);
}

// Returns new package.json text with the packages added (latest version), or null if nothing to add.
export function addPackagesToPackageJson(packageJson: string, names: string[]): string | null {
  if (names.length === 0) return null;
  try {
    const pkg = JSON.parse(packageJson);
    pkg.dependencies = { ...(pkg.dependencies ?? {}) };
    for (const name of names) pkg.dependencies[name] = "latest";
    return JSON.stringify(pkg, null, 2) + "\n";
  } catch {
    return null;
  }
}
