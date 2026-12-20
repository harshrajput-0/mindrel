import "server-only";
import { Sandbox } from "@e2b/code-interpreter";
import { CommandExitError, NotFoundError } from "e2b";
import {
  APP_DIR,
  APP_PORT,
  BUILD_ERROR_TAIL_LINES,
  DOCKER_BUILD_TIMEOUT_MS,
  INSTALL_BUILD_TIMEOUT_MS,
  QUICK_COMMAND_TIMEOUT_MS,
  SANDBOX_TEMPLATE,
  SANDBOX_TIMEOUT_MS,
  SCAFFOLD_TIMEOUT_MS,
  SERVER_CHECK_EVERY_SEC,
  SERVER_CHECK_TRIES,
  SERVER_START_TIMEOUT_MS,
} from "@/lib/constants";

// Basic sandbox creation — plain code-interpreter template
export async function createSandbox() {
  const sbx = await Sandbox.create({
    apiKey: process.env.E2B_API_KEY,
  });
  return sbx;
}

// Stops sandboxes that may still be running. A sandbox that already expired answers "not found",
// which is fine, so nothing here throws. Returns how many were stopped.
export async function killSandboxes(sandboxIds: string[]): Promise<number> {
  const results = await Promise.allSettled(
    sandboxIds.map((id) => Sandbox.kill(id, { apiKey: process.env.E2B_API_KEY })),
  );
  return results.filter((result) => result.status === "fulfilled" && result.value).length;
}

// Quick sanity check that sandbox creation + code execution works
export async function testSandbox() {
  const sbx = await createSandbox();
  console.log("Sandbox created:", sbx.sandboxId);

  const execution = await sbx.runCode('print("sandbox is alive")');

  await sbx.kill();

  return execution.logs;
}

// Creates a sandbox from your custom Docker-enabled template,
// scaffolds a Next.js app, builds it in Docker, and runs it
export async function createNextjsDockerSandbox() {
  const sbx = await Sandbox.create(SANDBOX_TEMPLATE, {
    apiKey: process.env.E2B_API_KEY,
    timeoutMs: SANDBOX_TIMEOUT_MS,
    network: {
      allowPublicTraffic: true,
    },
  });
  console.log("Sandbox running:", sbx.sandboxId);

  // Scaffold a Next.js app inside the sandbox
  await sbx.commands.run(
    "npx --yes create-next-app@latest app --ts --eslint --app --tailwind --use-npm --import-alias '@/*'",
    { timeoutMs: SCAFFOLD_TIMEOUT_MS },
  );

  // Write a Dockerfile for that app
  await sbx.files.write(
    `${APP_DIR}/Dockerfile`,
    `FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm install
RUN npm run build
EXPOSE ${APP_PORT}
CMD ["npm", "start"]`,
  );

  // Build and run the container
  await sbx.commands.run(`sudo docker build -t nextjs-app ${APP_DIR}`, {
    timeoutMs: DOCKER_BUILD_TIMEOUT_MS,
  });
  await sbx.commands.run(`sudo docker run -d -p ${APP_PORT}:${APP_PORT} nextjs-app`);

  // Public preview URL
  const host = sbx.getHost(APP_PORT);
  const url = `https://${host}`;
  console.log("Preview URL:", url);

  return { sandboxId: sbx.sandboxId, url };
}

export async function getSandbox(sandboxId: string) {
  return Sandbox.connect(sandboxId, { apiKey: process.env.E2B_API_KEY });
}

export const createNextjsDockerSandboxSteps = {
  async create() {
    const sbx = await Sandbox.create(SANDBOX_TEMPLATE, {
      apiKey: process.env.E2B_API_KEY,
      timeoutMs: SANDBOX_TIMEOUT_MS,
      network: { allowPublicTraffic: true },
    });
    return { sandboxId: sbx.sandboxId };
  },

  // Is the old sandbox still alive? If yes, give it more time and keep using it.
  async reuse(sandboxId: string) {
    try {
      const sbx = await getSandbox(sandboxId);
      await sbx.setTimeout(SANDBOX_TIMEOUT_MS);
      return true;
    } catch {
      return false; // it timed out or was deleted
    }
  },

  // Puts saved files back into a fresh sandbox (used when the old one is gone)
  async restoreFiles(sandboxId: string, files: Record<string, string>) {
    const sbx = await getSandbox(sandboxId);
    for (const [path, content] of Object.entries(files)) {
      await sbx.files.write(path.startsWith("/") ? path : `${APP_DIR}/${path}`, content);
    }
  },

  async scaffold(sandboxId: string) {
    const sbx = await getSandbox(sandboxId);
    await sbx.commands.run(
      "npx --yes create-next-app@latest app --ts --eslint --app --tailwind --use-npm --import-alias '@/*'",
      { timeoutMs: SCAFFOLD_TIMEOUT_MS },
    );
  },

  async buildImage(sandboxId: string) {
    const sbx = await getSandbox(sandboxId);
    await sbx.files.write(
      `${APP_DIR}/Dockerfile`,
      `FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm install
RUN npm run build
EXPOSE ${APP_PORT}
CMD ["npm", "start"]`,
    );
    await sbx.commands.run(`sudo docker build -t nextjs-app ${APP_DIR}`, {
      timeoutMs: DOCKER_BUILD_TIMEOUT_MS,
    });
  },

  async runContainer(sandboxId: string) {
    const sbx = await getSandbox(sandboxId);
    await sbx.commands.run(`sudo docker run -d -p ${APP_PORT}:${APP_PORT} nextjs-app`);
  },

  async getPreviewUrl(sandboxId: string) {
    const sbx = await getSandbox(sandboxId);
    const host = sbx.getHost(APP_PORT);
    return `https://${host}`;
  },

  // Builds the app (in the foreground, with a long timeout), then starts only
  // `npm run start` in the background and waits for the port.
  // Go live passes { build: false } because it has just built the app itself.
  async startServer(
    sandboxId: string,
    options: { build?: boolean; runner?: "next" | "vite" } = {},
  ) {
    const sbx = await getSandbox(sandboxId);

    // Stop the server from the previous run (if any) so the new one can use the app port.
    // The [n] trick stops pkill from matching its own command.
    await sbx.commands.run(
      "pkill -f '[n]ext-server' || true; pkill -f '[v]ite preview' || true; pkill -f '[n]pm run start' || true; sleep 1",
      { timeoutMs: QUICK_COMMAND_TIMEOUT_MS },
    );

    if (options.build !== false) {
      const built = await buildApp(sandboxId);
      if (!built.ok) throw new Error(`The build failed:\n${built.tail}`);
    }

    // Only the server runs in the background. The build is NOT hidden in here.
    const startCommand =
      options.runner === "vite" ? "npm run start" : `npm run start -- -H 0.0.0.0 -p ${APP_PORT}`;
    await sbx.commands.run(`cd ${APP_DIR} && ${startCommand} > /tmp/dev.log 2>&1`, {
      background: true,
      timeoutMs: 0,
    });

    // Wait up to about 60 seconds for the port to answer
    await sbx.commands.run(
      `for i in $(seq 1 ${SERVER_CHECK_TRIES}); do curl -sf localhost:${APP_PORT} >/dev/null && exit 0; sleep ${SERVER_CHECK_EVERY_SEC}; done; echo 'server did not start'; tail -n ${BUILD_ERROR_TAIL_LINES} /tmp/dev.log; exit 1`,
      { timeoutMs: SERVER_START_TIMEOUT_MS },
    );
  },
};

// ---------- Go live (phase 2) helpers ----------

// Runs `npm run build` and tells us if it passed, with the last lines of output.
// A failing build is a normal result here (the agent will try to fix it), not an exception.
export async function buildApp(sandboxId: string): Promise<{ ok: boolean; tail: string }> {
  const sbx = await getSandbox(sandboxId);
  const command =
    `cd ${APP_DIR} && npm run build > /tmp/build.log 2>&1; code=$?; ` +
    `tail -n ${BUILD_ERROR_TAIL_LINES} /tmp/build.log; exit $code`;

  try {
    const result = await sbx.commands.run(command, { timeoutMs: INSTALL_BUILD_TIMEOUT_MS });
    return { ok: true, tail: result.stdout };
  } catch (e) {
    // A non-zero exit code means the build failed. The output is on the error.
    if (e instanceof CommandExitError)
      return { ok: false, tail: e.stdout || e.stderr || e.error || "" };
    throw e; // a real problem (timeout, sandbox gone, ...)
  }
}

export const goLiveSandboxSteps = {
  // Writes every file into the app folder (parent folders are created for us)
  async writeFiles(sandboxId: string, files: Record<string, string>) {
    const sbx = await getSandbox(sandboxId);
    const entries = Object.entries(files).map(([path, data]) => ({
      path: `${APP_DIR}/${path}`,
      data,
    }));
    await sbx.files.write(entries);
  },

  async installPackages(sandboxId: string) {
    const sbx = await getSandbox(sandboxId);
    await sbx.commands.run(`cd ${APP_DIR} && npm install --silent --no-audit --no-fund`, {
      timeoutMs: INSTALL_BUILD_TIMEOUT_MS,
    });
  },

  // Copies the files back from the sandbox, so the saved copy matches what the agent left there
  // (it may have edited files or run npm install in the terminal).
  // A file that is gone from the sandbox is removed. Any other read problem is an error,
  // so a flaky read can never delete a good file.
  async readFilesBack(sandboxId: string, files: Record<string, string>) {
    const sbx = await getSandbox(sandboxId);
    const result: Record<string, string> = {};

    for (const path of Object.keys(files)) {
      try {
        result[path] = await sbx.files.read(`${APP_DIR}/${path}`);
      } catch (e) {
        if (e instanceof NotFoundError) continue; // deleted in the sandbox
        throw e;
      }
    }
    return result;
  },
};
