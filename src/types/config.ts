import type {
  NumericStateKey,
  ProfileId,
  ProfileSettings,
  WidgetState,
} from "./state";

export interface StepperLimits {
  step: number;
  min: number;
  max: number;
}

export interface WidgetConfig {
  /** Legacy localStorage key; must not be changed. */
  storageKey: string;
  /** Legacy host id; must not be changed. */
  widgetId: string;
  textSelectors: string;
}

export interface PresetCollection {
  presets: Partial<Record<ProfileId, ProfileSettings>>;
  /** Historical dyslexia values used by the state migration. */
  previousDyslexiaPresets: ProfileSettings[];
}

export type StepperSettings = Record<
  Extract<NumericStateKey, "textSize" | "lineHeight" | "letterSpacing">,
  StepperLimits
>;

export type Defaults = WidgetState;
