import type {
  EffectiveLanguage,
  WidgetState,
} from "./state";
import type { TranslationKey, TranslationParams } from "./i18n";

export interface MotionController {
  shouldReduceMotion(): boolean;
  applyGlobal(): void;
  restore(): void;
  pauseWithin(root: Node): void;
  pauseAnimationsWithin(root: Node): void;
  resume(): void;
}

export interface GlobalStyleController {
  apply(): void;
  clear(): void;
}

export interface WidgetContext {
  readonly host: HTMLElement;
  readonly shadow: ShadowRoot;
  getState(): WidgetState;
  language(): EffectiveLanguage;
  t(key: TranslationKey, params?: TranslationParams): string;
  save(): void;
  motion: MotionController;
  globalStyles: GlobalStyleController;
}
