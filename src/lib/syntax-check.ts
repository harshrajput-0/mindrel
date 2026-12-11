import vm from "node:vm";

export function findSyntaxErrors(files: Record<string, string>): string[] {
  const problems: string[] = [];

  for (const [path, code] of Object.entries(files)) {
    if (!/\.(js|cjs)$/.test(path)) continue;

    try {
      new vm.Script(`(function (exports, require, module, __filename, __dirname) {${code}\n})`, {
        filename: path,
      });
    } catch (e) {
      const error = e as Error;

      const line = /:(\d+)\b/.exec(String(error.stack).split("\n")[0])?.[1];
      problems.push(`${path}${line ? ` (line ${line})` : ""}: ${error.message}`);
    }
  }
  return problems;
}
