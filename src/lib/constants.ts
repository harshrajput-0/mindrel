// Change a number here once and it updates everywhere.
// (No "server-only" here, so both the browser and the server can import it.)

const MINUTE = 60_000; // milliseconds

// ---------- Sandbox (E2B) ----------
export const SANDBOX_TEMPLATE = "nextjs-docker"; // E2B template name
export const SANDBOX_TIMEOUT_MS = 12 * MINUTE; // how long a sandbox stays alive (also extended on reuse)
export const APP_DIR = "/home/user/app"; // where the Next.js app lives in the sandbox
export const APP_PORT = 3000; // port the preview server listens on

// ---------- Sandbox commands ----------
export const SCAFFOLD_TIMEOUT_MS = 2 * MINUTE; // create-next-app
export const DOCKER_BUILD_TIMEOUT_MS = 3 * MINUTE; // docker build
export const SERVER_START_TIMEOUT_MS = 90_000; // total wait for the server to answer
export const SERVER_CHECK_TRIES = 30; // how many times we check the server
export const SERVER_CHECK_EVERY_SEC = 2; // seconds between checks

// ---------- Agent ----------
export const AGENT_MAX_ITERATIONS = 15; // max steps the agent can take
export const TOOL_OUTPUT_MAX_CHARS = 6000; // longest tool output sent back to the model
export const STEP_LOG_MAX_CHARS = 2000; // command output saved on a step
export const STEP_FILE_MAX_CHARS = 3000; // file content saved on a step
export const STEP_DETAIL_MAX_CHARS = 3000; // hard limit for any step detail in the database

// ---------- Chat (browser) ----------
export const POLL_EVERY_MS = 1500; // ask "how is the build going?" this often
export const GIVE_UP_AFTER_MS = 10 * MINUTE; // stop waiting for a build after this long
