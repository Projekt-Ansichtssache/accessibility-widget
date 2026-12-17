import type {
  NumericStateKey,
  ProfileId,
  ProfileSettings,
  WidgetPosition,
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
  /** Default corner for the floating trigger; user drag position takes priority. */
  widgetPosition: WidgetPosition;
  /** Distance in CSS pixels from the selected viewport edges. */
  offsetX: number;
  offsetY: number;
  /** Stacking level of the widget host, which bounds all shadow-DOM layers. */
  zIndex: number;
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
