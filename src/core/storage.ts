import { CONFIG } from "./config";
import type { WidgetState } from "../types";

export function readStoredState(): unknown {
  try {
    const raw = localStorage.getItem(CONFIG.storageKey);
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null;
  }
}

export function writeStoredState(state: WidgetState): boolean {
  try {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
