// Change a number here once and it updates everywhere.
// (No "server-only" here, so both the browser and the server can import it.)

const MINUTE = 60_000; // milliseconds

// ---------- Sandbox (E2B) ----------
export const SANDBOX_TEMPLATE = "nextjs-docker";
export const SANDBOX_TIMEOUT_MS = 12 * MINUTE; // Sandbox lifetime; extended when an existing sandbox is reused
export const APP_DIR = "/home/user/app"; // Working directory of app
export const APP_PORT = 3000;

// ---------- Sandbox commands ----------

export const SCAFFOLD_TIMEOUT_MS = 2 * MINUTE; // Next.js app
export const DOCKER_BUILD_TIMEOUT_MS = 3 * MINUTE; // Docker build

// FOR SERVER PREVIEW
export const SERVER_START_TIMEOUT_MS = 90_000; // Server to become availbale for preview
export const SERVER_CHECK_TRIES = 30; // Attempt to check server availability
export const SERVER_CHECK_EVERY_SEC = 2; // Delay between chek

// ---------- Agent ----------
export const AGENT_MAX_ITERATIONS = 15; // Max steps the agent can take
export const TOOL_OUTPUT_MAX_CHARS = 6000; // Longest tool output sent back to the model
export const STEP_LOG_MAX_CHARS = 2000; // Command output saved on a step
export const STEP_FILE_MAX_CHARS = 3000; // File content saved on a step
export const STEP_DETAIL_MAX_CHARS = 3000; // Max limit for any step detail in the database

// ---------- Chat (browser) ----------
export const POLL_EVERY_MS = 1500; // Interval for asking "how is the build going?"
export const GIVE_UP_AFTER_MS = 10 * MINUTE; // Stop waiting for a build after this long
