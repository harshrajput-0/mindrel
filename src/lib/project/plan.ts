export interface PlanItem {
  path: string;
  purpose: string;
}

export interface RunPlan {
  title: string;
  items: PlanItem[];
  baseline: Record<string, string>; // path -> fingerprint of the file when the plan was made
}

export interface PlanItemView extends PlanItem {
  done: boolean;
}

// What the chat shows
export interface PlanView {
  title: string;
  items: PlanItemView[];
  done: number;
  total: number;
}

export const MAX_PLAN_FILES = 30;

export function hashText(text: string) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function baselineOf(files: Record<string, string>): Record<string, string> {
  const baseline: Record<string, string> = {};

  for (const [path, content] of Object.entries(files)) baseline[path] = hashText(content);
  return baseline;
}

// Checking shape before trusting it, since plan comes from databse as JSON
export function isPlan(value: unknown): value is RunPlan {
  if (!value || typeof value !== "object") return false;
  const plan = value as Partial<RunPlan>;

  return (
    typeof plan.title === "string" &&
    Array.isArray(plan.items) &&
    plan.items.every(
      (item) => item && typeof item.path === "string" && typeof item.purpose === "string",
    ) &&
    !!plan.baseline &&
    typeof plan.baseline === "object"
  );
}

export function planProgress(plan: RunPlan, files: Record<string, string>): PlanView {
  const items = plan.items.map((item) => {
    const content = files[item.path];

    // NOTICE: File is considered done when its content changes from the baseline,
    //         not necessarily when it is successfully completed or correct.
    const done = content !== undefined && hashText(content) !== plan.baseline[item.path];
    return { ...item, done };
  });

  return {
    title: plan.title,
    items,
    done: items.filter((i) => i.done).length,
    total: items.length,
  };
}

// Remove items that aren't wriiten (used when agent says it is finished)
export function withoutUnwrittenItems(plan: RunPlan, files: Record<string, string>): RunPlan {
  const view = planProgress(plan, files);
  const written = new Set(view.items.filter((i) => i.done).map((i) => i.path));
  return { ...plan, items: plan.items.filter((i) => written.has(i.path)) };
}

// Report on what is finished and what is left
export function describeProgress(view: PlanView): string {
  const finished = view.items.filter((i) => i.done).map((i) => i.path);
  const remaining = view.items.filter((i) => !i.done);

  return (
    `Plan: ${view.title}\n` +
    `Finished files (already saved): ${finished.length ? finished.join(", ") : "none"}\n` +
    `Remaining files:\n${remaining.map((i) => `- ${i.path}: ${i.purpose}`).join("\n") || "- none"}`
  );
}
