import JSZip from "jszip";
import { getOwnedRun } from "@/lib/owner";
import { onlySafeFiles } from "@/lib/files";

// Download the files of a run as a .zip. Only the owner of the run can do this.
export async function GET(_req: Request, { params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;

  // Not found, someone else's run, and old runs without an owner all get the same answer
  const run = await getOwnedRun(runId);
  if (!run) return Response.json({ error: "Not found" }, { status: 404 });

  // Agent output is untrusted: keep only safe paths so the zip cannot write outside its folder
  const files = onlySafeFiles((run.files ?? {}) as Record<string, string>);
  const paths = Object.keys(files);
  if (paths.length === 0) return Response.json({ error: "No files" }, { status: 404 });

  const zip = new JSZip();
  for (const path of paths) zip.file(path, files[path]);
  const bytes = await zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });

  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="app-${run.id.slice(0, 8)}.zip"`,
      "Cache-Control": "no-store",
    },
  });
}
