import "server-only";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;
const failures = new Map<string, number[]>();

function recent(key: string) {
  const now = Date.now();
  const list = (failures.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  failures.set(key, list);
  return list;
}

export function lockedFor(...keys: string[]) {
  const now = Date.now();
  let wait = 0;
  for (const key of keys) {
    const list = recent(key);
    if (list.length >= MAX_FAILURES) wait = Math.max(wait, WINDOW_MS - (now - list[0]));
  }
  return Math.ceil(wait / 60_000);
}

export function recordFailure(...keys: string[]) {
  for (const key of keys) recent(key).push(Date.now());
}

export function clearFailures(...keys: string[]) {
  for (const key of keys) failures.delete(key);
}

export function failureDelay() {
  return new Promise((resolve) => setTimeout(resolve, 600 + Math.random() * 400));
}
