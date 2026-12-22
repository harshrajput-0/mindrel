// Change a number here once and it updates everywhere.
// (No "server-only" here, so both the browser and the server can import it.)

const MINUTE = 60_000; // milliseconds

// ---------- Contact and social links ----------
export const CONTACT_EMAIL = "harshrajput.dev@proton.me";
export const GITHUB_URL = "https://github.com/harshrajput-0";
export const LINKEDIN_URL = "https://www.linkedin.com/in/harshrajput0426/";
export const X_URL = "https://x.com/HarshRajpu0426";
export const PORTFOLIO_URL = "https://harshrajput-0.vercel.app";

// ---------- Layout: sidebar and artifact panel ----------
export const SIDEBAR_MIN_PX = 240;
export const SIDEBAR_MAX_PX = 480;
export const SIDEBAR_DEFAULT_PX = 320; // keep equal to the --sidebar-width set in (chat)/layout.tsx
export const SIDEBAR_WIDTH_KEY = "mindrel:sidebar-width"; // localStorage key

export const PANEL_MIN_PX = 360; // smallest the artifact panel can be
export const CHAT_MIN_PX = 430; // chat never gets narrower than this while dragging
export const PANEL_SNAP_PX = 60; // drag this far past the chat minimum and the panel snaps to expanded

// ---------- Better Auth ----------
export const EXPIRES_IN = 60 * 60 * 24 * 7;
export const UPDATE_AGE = 60 * 60 * 24;
export const COOKIE_MAX_AGE = 60 * 60 * 24;

// Password rules. Better Auth (src/lib/auth/auth.ts) and auth forms
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 40;

// Where the verification link sends people (Better Auth adds ?error=... if the link is bad)
export const VERIFY_EMAIL_PATH = "/verify-email";

// How long the "resend email" button waits before it works again (seconds)
export const RESEND_COOLDOWN_SECONDS = 30;

// ---------- Sandbox (E2B) ----------
export const SANDBOX_TEMPLATE = "nextjs-docker";
export const SANDBOX_TIMEOUT_MS = 12 * MINUTE; // Sandbox lifetime; extended when an existing sandbox is reused
export const APP_DIR = "/home/user/app"; // Working directory of app
export const APP_PORT = 3000;

// ---------- Sandbox commands ----------

export const SCAFFOLD_TIMEOUT_MS = 2 * MINUTE; // Next.js app
export const DOCKER_BUILD_TIMEOUT_MS = 3 * MINUTE; // Docker build
// E2B stops a command after 60s unless we say otherwise, which kills npm install and builds.
// So every sandbox command passes its own timeout.
export const INSTALL_BUILD_TIMEOUT_MS = 4 * MINUTE; // npm install, npm run build, agent terminal
export const QUICK_COMMAND_TIMEOUT_MS = 30_000; // short commands (pkill, ls, reading a log)

// FOR SERVER PREVIEW
export const SERVER_START_TIMEOUT_MS = 90_000; // Server to become availbale for preview
export const SERVER_CHECK_TRIES = 30; // Attempt to check server availability
export const SERVER_CHECK_EVERY_SEC = 2; // Delay between chek

// ---------- Continue a stopped build ----------
export const MAX_RESUMES = 5; // How many times one build can be continued

// ---------- Go live (phase 2) ----------
export const MAX_REPAIR_ROUNDS = 3; // How many times the agent may try to fix a failing build
export const BUILD_ERROR_TAIL_LINES = 40; // Last lines of the build output we keep

// ---------- Agent ----------
export const AGENT_MAX_ITERATIONS = 15; // Max steps the agent can take
export const TOOL_OUTPUT_MAX_CHARS = 6000; // Longest tool output sent back to the model
export const STEP_LOG_MAX_CHARS = 2000; // Command output saved on a step
export const STEP_FILE_MAX_CHARS = 3000; // File content saved on a step
export const STEP_DETAIL_MAX_CHARS = 3000; // Max limit for any step detail in the database

// ---------- Attachments ----------
export const MAX_ATTACHMENTS = 5; // Files in one message
export const MAX_ATTACHMENT_MB = 10; // Size of one file (hosts like Vercel allow only about 4.5MB per upload)
export const MAX_TEXT_FILE_CHARS = 100_000; // Text and code files are cut after this many characters

// ---------- Voice input (mic button) ----------
export const MAX_RECORDING_SECONDS = 180; // A recording stops and is sent after this long (about 5.8MB as a WAV file)
export const DICTATION_SILENCE_SECONDS = 10; // Silence for this long ends the recording

// ---------- Chat (browser) ----------
export const POLL_EVERY_MS = 1500; // Interval for asking "how is the build going?"
export const GIVE_UP_AFTER_MS = 10 * MINUTE; // Stop waiting for a build after this long
export const LIVE_GIVE_UP_AFTER_MS = 25 * MINUTE; // Stop waiting for "go live" (install + build + fixes) after this long
export const PREVIEW_HOST_SUFFIX = ".e2b.app"; // Only sandbox addresses are shown in the preview iframe

// ---------- Cloudinary----------
export const ORPHAN_AGE_MS = 24 * 60 * 60 * 1000; // grace period: don't touch an upload until it's a day old

// When someone deletes their account, we stop any sandbox started in the last 2 hours
// (sandboxes live 12 minutes, and longer only when a run reuses them)
export const SANDBOX_CLEANUP_WINDOW_MS = 2 * 60 * 60 * 1000;

// The Inngest event sent after an account is deleted. It carries the leftovers to clean up.
export const ACCOUNT_DELETED_EVENT = "account/deleted";
