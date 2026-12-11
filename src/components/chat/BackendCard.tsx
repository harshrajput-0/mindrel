import type { ChatArtifact } from "@/lib/types";

// A backend is never run here. This card tells the person how to run the files they downloaded.
export function BackendCard({ artifact }: { artifact: ChatArtifact }) {
  const hasEnv = artifact.files[".env.example"] !== undefined;
  const hasReadme = artifact.files["README.md"] !== undefined;

  // The port the server uses when PORT is not set (the code usually says: process.env.PORT || 3000)
  const port =
    /process\.env\.PORT\s*\|\|\s*(\d{2,5})/.exec(artifact.files["server.js"] ?? "")?.[1] ?? "3000";

  const steps = [
    { text: "Download the .zip and unzip it.", command: null },
    { text: "Open a terminal in that folder and install:", command: "npm install" },
    ...(hasEnv
      ? [
          {
            text: "Copy the example settings file and fill in any values:",
            command: "cp .env.example .env",
          },
        ]
      : []),
    { text: "Start the server:", command: "npm start" },
    { text: "Open it in your browser:", command: `http://localhost:${port}` },
  ];

  return (
    <div className="flex-1 overflow-auto p-5">
      <p className="mb-1 text-sm font-medium">Backend (Express)</p>
      <p className="text-muted-foreground mb-4 text-xs">
        This is a backend, so it is not run here. Run it on your computer:
      </p>

      <ol className="flex flex-col gap-3">
        {steps.map((step, i) => (
          <li key={step.text} className="flex gap-3 text-[13px]">
            <span className="bg-muted grid size-5 shrink-0 place-items-center rounded-full text-[11px]">
              {i + 1}
            </span>
            <div className="min-w-0">
              <p>{step.text}</p>
              {step.command && (
                <code className="bg-muted mt-1 inline-block max-w-full overflow-x-auto rounded-md px-2 py-1 font-mono text-xs">
                  {step.command}
                </code>
              )}
            </div>
          </li>
        ))}
      </ol>

      {hasReadme && (
        <p className="text-muted-foreground mt-5 text-xs">
          The endpoints and example requests are in <span className="font-mono">README.md</span>{" "}
          (see the Code tab).
        </p>
      )}
    </div>
  );
}
