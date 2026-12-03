// FR-2.5: allow only one evaluation at a time for a learner and problem.
// Held in memory, so it protects one server instance (documented limitation).
const running = new Set<string>();

export function acquire(key: string): boolean {
  if (running.has(key)) return false;
  running.add(key);
  return true;
}

export function release(key: string): void {
  running.delete(key);
}
