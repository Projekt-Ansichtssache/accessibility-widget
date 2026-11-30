const MOTION_PREFERENCE_EVENT = "a11y-motion-preference-change";

export function onMotionPreferenceChange(handler: () => void): void {
  window.addEventListener(MOTION_PREFERENCE_EVENT, handler);
}

export function dispatchMotionPreferenceChange(): void {
  window.dispatchEvent(new Event(MOTION_PREFERENCE_EVENT));
}
