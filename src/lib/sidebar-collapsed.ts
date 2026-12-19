const KEY = "gg-sidebar-collapsed";

const listeners = new Set<() => void>();

export function subscribeSidebarCollapsed(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

export function getSidebarCollapsed() {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(KEY) === "1";
}

export function getSidebarCollapsedServerSnapshot() {
  return false;
}

export function setSidebarCollapsed(value: boolean) {
  window.localStorage.setItem(KEY, value ? "1" : "0");
  for (const listener of listeners) listener();
}
