/** Shadow DOM stylesheet; visually identical to the legacy widget stylesheet. */
export function widgetCSS(): string {
  return `
      :host {
        all: initial;
        --panel-neutral-text: #000;
        font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        font-size: 16px;
        line-height: 1.4;
        color: #1a1a2e;
      }

      :host([data-large-cursor]),
      :host([data-large-cursor]) * {
        cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Cpath d='M8 3v34l9-9 7 15 7-3-7-15h14z' fill='white' stroke='black' stroke-width='3' stroke-linejoin='round'/%3E%3C/svg%3E") 8 3, auto !important;
      }
      :host([data-strong-focus-ring]) :focus-visible {
        outline: 4px solid #ff6600 !important;
        outline-offset: 4px !important;
      }
      :host([data-target-spacing]) :is(button, input, select, textarea, [role="button"]) {
        margin: 0.25em !important;
      }
      :host([data-large-targets]) :is(button, input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]), select, textarea, [role="button"], [onclick]):not(a[href]):not([role="link"]) {
        box-sizing: border-box !important;
        min-block-size: 48px !important;
        min-inline-size: 48px !important;
        touch-action: manipulation !important;
      }
      :host([data-large-targets]) :is(a[href], [role="link"]) {
        padding-block: max(0.75em, 12px) !important;
        padding-inline: max(0.5em, 8px) !important;
        touch-action: manipulation !important;
      }

      *, *::before, *::after {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }
      [hidden] {
        display: none !important;
      }

      .wrapper {
        position: absolute;
        width: 56px;
        height: 56px;
        z-index: 999999;
        pointer-events: none;
      }
      .trigger-btn,
      .panel {
        pointer-events: auto;
      }

      :host([data-reduced-motion]) *,
      :host([data-reduced-motion]) *::before,
      :host([data-reduced-motion]) *::after,
      :host([data-reduced-motion]) *::marker {
        /* animation: none stops widget-internal animations completely under
         * reduced motion; transitions keep 0.001ms so transitionend still fires.
         */
        animation: none !important;
        transition-duration: 0.001ms !important;
        transition-delay: 0ms !important;
        scroll-behavior: auto !important;
      }

      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
          animation-duration: 0.001ms !important;
          animation-delay: 0ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.001ms !important;
          scroll-behavior: auto !important;
        }
      }

      .reading-progress {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 10px;
        background: #e2e8f0;
        visibility: hidden;
        pointer-events: none;
        z-index: 999998;
      }
      .reading-progress-fill {
        width: 0;
        height: 100%;
        background: #005fcc;
        box-shadow: 0 1px 5px rgba(0, 95, 204, 0.45);
        transition: width 0.12s linear;
      }
      .reading-progress-label {
        position: absolute;
        top: 16px;
        left: 12px;
        padding: 6px 10px;
        border: 1px solid #cbd5e1;
        border-radius: 6px;
        background: #fff;
        color: #172033;
        font-family: "Atkinson Hyperlegible", Arial, Helvetica, sans-serif;
        font-size: 18px;
        font-weight: 700;
        line-height: 1.4;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
      }
      .reading-progress.visible,
      .reading-ruler.visible,
      .reading-magnifier.visible {
        visibility: visible;
      }
      .focus-mask-overlay {
        position: fixed;
        inset: 0;
        background:
          linear-gradient(
            to right,
            rgba(0, 0, 0, 0.58) 0 var(--focus-mask-left, 0px),
            transparent var(--focus-mask-left, 0px)
              calc(var(--focus-mask-left, 0px) + var(--focus-mask-width, 100vw)),
            rgba(0, 0, 0, 0.58)
              calc(var(--focus-mask-left, 0px) + var(--focus-mask-width, 100vw))
              100%
          ),
          linear-gradient(
            to bottom,
            rgba(0, 0, 0, 0.58) 0,
            rgba(0, 0, 0, 0.58) var(--focus-mask-top, 0px),
            transparent var(--focus-mask-top, 0px),
            transparent var(--focus-mask-bottom, 0px),
            rgba(0, 0, 0, 0.58) var(--focus-mask-bottom, 0px),
            rgba(0, 0, 0, 0.58) 100%
          );
        visibility: hidden;
        pointer-events: none;
        z-index: 999996;
      }
      .focus-mask-overlay.visible {
        visibility: visible;
      }
      .reading-ruler {
        position: fixed;
        left: 0;
        width: 100%;
        background: rgba(255, 235, 59, 0.18);
        border-block: 1px solid rgba(0, 0, 0, 0.45);
        visibility: hidden;
        pointer-events: none;
        z-index: 999997;
      }
      .reading-magnifier {
        position: fixed;
        width: min(300px, calc(100vw - 16px));
        height: 160px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        gap: 5px;
        padding: 8px;
        border: 3px solid #005fcc;
        border-radius: 14px;
        background: #fff;
        color: #172033;
        font-family: "Atkinson Hyperlegible", Arial, Helvetica, sans-serif;
        font-size: 28px;
        font-weight: 600;
        line-height: 1.45;
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.28);
        visibility: hidden;
        pointer-events: none;
        z-index: 999996;
      }
      .reading-magnifier-title {
        color: #005fcc;
        font-size: 16px;
        font-weight: 800;
        text-transform: uppercase;
      }
      .reading-magnifier-viewport {
        position: relative;
        flex: 1;
        overflow: hidden;
        border: 1px solid #cbd5e1;
        background: #fff;
      }
      .reading-magnifier-content {
        position: absolute;
        top: 0;
        left: 0;
        transform-origin: top left;
        pointer-events: none;
      }

      /* ── Trigger Button ─────────────────────────────────────── */
      .trigger-btn {
        width: 56px;
        height: 56px;
        touch-action: none;
        border-radius: 50%;
        border: none;
        background: #005fcc;
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 4px 14px rgba(0,0,0,0.25);
        transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
      }
      .trigger-btn {
        cursor: grab;
      }
      .trigger-btn.dragging {
        cursor: grabbing;
        transition: none;
      }
      .trigger-btn:hover {
        background: #004ba3;
        transform: scale(1.06);
        box-shadow: 0 6px 20px rgba(0,0,0,0.30);
      }
      .trigger-btn:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 3px;
      }
      .trigger-btn svg {
        pointer-events: none;
      }

      /* ── Panel ──────────────────────────────────────────────── */
      .panel {
        position: absolute;
        width: min(380px, calc(100vw - 40px));
        height: min(80vh, calc(100vh - 112px));
        max-height: min(80vh, calc(100vh - 112px));
        height: min(80dvh, calc(100dvh - 112px));
        max-height: min(80dvh, calc(100dvh - 112px));
        background: #ffffff;
        border-radius: 14px;
        box-shadow: 0 12px 40px rgba(0,0,0,0.18);
        border: 1px solid #e2e2e2;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        overscroll-behavior: contain;
        animation: a11y-slide-up 0.22s ease-out;
      }
      .panel.hidden {
        display: none !important;
      }

      @keyframes a11y-slide-up {
        from { opacity: 0; transform: translateY(12px); }
        to   { opacity: 1; transform: translateY(0); }
      }

      /* ── Panel Header ───────────────────────────────────────── */
      .panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 18px;
        background: #f7f8fa;
        border-bottom: 1px solid #e5e5e5;
      }
      .panel-title {
        font-weight: 700;
        font-size: 15px;
        color: #1a1a2e;
      }
      .panel-heading {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .save-status {
        min-height: 1em;
        color: #276749;
        font-size: 14px;
        font-weight: 600;
        visibility: hidden;
      }
      .save-status.visible {
        visibility: visible;
      }
      .save-status.error {
        color: #9b1c1c;
      }
      .icon-btn {
        width: 44px;
        height: 44px;
        border: none;
        background: transparent;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: #555;
        transition: background 0.15s;
      }
      .icon-btn:hover {
        background: #e8e8e8;
      }
      .icon-btn:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 2px;
      }

      /* ── Panel Body ─────────────────────────────────────────── */
      .panel-body {
        overflow-y: auto;
        overscroll-behavior-y: contain;
        -webkit-overflow-scrolling: touch;
        padding: 16px 18px 20px;
        flex: 1;
      }

      .view-mode-switch {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4px;
        margin-bottom: 12px;
        padding: 4px;
        border-radius: 10px;
        background: #f0f1f3;
      }
      .view-mode-btn {
        min-height: 44px;
        padding: 8px;
        border: 1px solid #d6dae1;
        border-radius: 8px;
        background: #fff;
        color: #333;
        font: inherit;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.15s, border-color 0.15s, color 0.15s;
      }
      .view-mode-btn.active {
        border-color: #005fcc;
        background: #e6f0ff;
        color: #005fcc;
      }
      .view-mode-btn:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 2px;
      }
      .speech-status:empty {
        display: none;
      }

      /* ── Settings Search ────────────────────────────────────── */
      .settings-search {
        display: flex;
        align-items: center;
        gap: 8px;
        height: 44px;
        margin: 14px 0 12px;
        padding: 0 11px;
        border: 2px solid #d6dae1;
        border-radius: 10px;
        background: #fff;
        color: #667085;
      }
      .settings-search:focus-within {
        border-color: #005fcc;
        outline: 3px solid rgba(0, 95, 204, 0.18);
      }
      .settings-search input {
        min-width: 0;
        min-height: 44px;
        flex: 1;
        border: none;
        outline: none;
        background: transparent;
        color: #1a1a2e;
        font: inherit;
        font-size: 16px;
      }
      .settings-search input::placeholder {
        color: #667085;
        opacity: 1;
      }
      .settings-search-empty {
        margin: 8px 0 14px;
        padding: 12px;
        border-radius: 8px;
        background: #f2f4f7;
        color: #475467;
        text-align: center;
      }

      /* ── Tabs ───────────────────────────────────────────────── */
      .tabs {
        display: flex;
        gap: 4px;
        margin-bottom: 16px;
        background: #f0f1f3;
        border-radius: 10px;
        padding: 4px;
      }
      .tab {
        flex: 1;
        min-height: 44px;
        padding: 8px 6px;
        border: none;
        background: transparent;
        border-radius: 8px;
        font-size: 16px;
        font-weight: 600;
        color: #555;
        cursor: pointer;
        transition: background 0.15s, color 0.15s;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .tab:hover {
        color: #1a1a2e;
      }
      .tab.active {
        background: #fff;
        color: #005fcc;
        box-shadow: 0 1px 4px rgba(0,0,0,0.08);
      }
      .tab:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 2px;
      }

      /* ── Tab Panels ─────────────────────────────────────────── */
      .tab-panel.hidden { display: none !important; }
      .simple-view-options {
        display: none;
        margin-top: 16px;
      }
      .simple-view-options .range-row,
      .simple-view-options .toggle-row {
        margin-bottom: 8px;
        padding: 10px;
        border: 1px solid #e3e8ef;
        border-radius: 8px;
        background: #f8fafc;
      }
      .simple-view-options .contrast-grid {
        margin-bottom: 12px;
      }
      #a11y-panel[data-simple-view="true"]:not(.searching) .language-row,
      #a11y-panel[data-simple-view="true"]:not(.searching) .widget-theme-row,
      #a11y-panel[data-simple-view="true"]:not(.searching) .tabs,
      #a11y-panel[data-simple-view="true"]:not(.searching) #tab-display,
      #a11y-panel[data-simple-view="true"]:not(.searching) #tab-reading {
        display: none !important;
      }
      #a11y-panel[data-simple-view="true"]:not(.searching) #simple-profile-options {
        display: block !important;
      }
      #a11y-panel[data-simple-view="true"]:not(.searching) #simple-view-options {
        display: block;
      }

      /* ── Section Labels ─────────────────────────────────────── */
      .section-label {
        font-size: 14px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #888;
        margin-bottom: 10px;
        margin-top: 16px;
      }
      .section-label:first-child { margin-top: 0; }

      /* ── Profile Grid ───────────────────────────────────────── */
      .profile-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
      }
      .profile-btn {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        padding: 10px 6px;
        border: 2px solid #e8e8e8;
        background: #fafbfc;
        border-radius: 10px;
        cursor: pointer;
        transition: border-color 0.15s, background 0.15s, transform 0.1s;
      }
      .profile-btn:hover {
        border-color: #005fcc;
        background: #f0f7ff;
      }
      .profile-btn.active {
        border-color: #005fcc;
        background: #e6f0ff;
        box-shadow: 0 0 0 1px #005fcc inset;
      }
      .profile-btn:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 2px;
      }
      .profile-tooltip {
        position: static;
        inline-size: 1px;
        block-size: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
      .profile-description {
        min-block-size: 3.2em;
        box-sizing: border-box;
        margin-block: 7px 2px;
        padding: 7px 10px;
        border: 0;
        border-inline-start: 3px solid #005fcc;
        border-radius: 0 6px 6px 0;
        background: #f7f9fc;
        color: #253044;
        font-size: 13px;
        font-weight: 500;
        line-height: 1.45;
        text-align: start;
        overflow-wrap: anywhere;
      }
      .profile-description[data-visible="false"] {
        border-inline-start-color: #9aa8b8;
        color: #586579;
      }
      :host([data-dark-theme]) .profile-description {
        background: #242424;
        color: #f1f5f9;
      }
      :host([data-dark-theme]) .profile-description[data-visible="false"] {
        border-inline-start-color: #697789;
        color: #b6c0cd;
      }
      .profile-icon {
        font-size: 20px;
        line-height: 1;
      }
      .profile-name {
        font-size: 13.5px;
        font-weight: 600;
        color: #333;
        text-align: center;
      }

      /* ── Contrast Grid ──────────────────────────────────────── */
      .contrast-grid {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr 1fr;
        gap: 6px;
      }
      .contrast-btn {
        min-height: 44px;
        padding: 8px 4px;
        border: 2px solid #e8e8e8;
        background: #fafbfc;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: border-color 0.15s, background 0.15s;
        color: #333;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .contrast-btn:hover {
        border-color: #005fcc;
      }
      .contrast-btn.active {
        border-color: #005fcc;
        background: #e6f0ff;
        color: #005fcc;
      }
      .contrast-btn:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 2px;
      }

      /* ── Steppers ───────────────────────────────────────────── */
      .stepper-row {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .stepper-btn {
        width: 44px;
        height: 44px;
        border: 2px solid #ddd;
        background: #fafbfc;
        border-radius: 8px;
        font-size: 18px;
        font-weight: 700;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #333;
        transition: border-color 0.15s, background 0.15s;
      }
      .stepper-btn:hover {
        border-color: #005fcc;
        background: #f0f7ff;
      }
      .stepper-btn:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 2px;
      }
      .stepper-btn.reset {
        margin-left: auto;
        width: 44px;
        height: 44px;
        font-size: 16px;
        color: #888;
        border-color: transparent;
        background: transparent;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .stepper-btn.reset:hover {
        color: #d33;
        border-color: transparent;
        background: #fff0f0;
      }
      .range-stepper-btn {
        width: 44px;
        height: 44px;
        border: 2px solid #ddd;
        background: #fafbfc;
        border-radius: 8px;
        font-size: 18px;
        font-weight: 700;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #333;
        transition: border-color 0.15s, background 0.15s;
      }
      .range-stepper-btn:hover {
        border-color: #005fcc;
        background: #f0f7ff;
      }
      .range-stepper-btn:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 2px;
      }
      .range-stepper-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        border-color: #ddd;
        background: #f0f0f0;
      }
      .stepper-value {
        min-width: 60px;
        text-align: center;
        font-weight: 700;
        font-size: 16px;
        color: #1a1a2e;
      }

      /* ── Alignment Row ──────────────────────────────────────── */
      .align-row {
        display: flex;
        gap: 6px;
      }
      .align-btn {
        flex: 1;
        min-height: 44px;
        padding: 8px 6px;
        border: 2px solid #e8e8e8;
        background: #fafbfc;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: border-color 0.15s, background 0.15s;
        color: #333;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .align-btn:hover {
        border-color: #005fcc;
      }
      .align-btn.active {
        border-color: #005fcc;
        background: #e6f0ff;
        color: #005fcc;
      }
      .align-btn:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 2px;
      }

      /* ── Toggle Switches ────────────────────────────────────── */
      .toggle-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 0;
        border-bottom: 1px solid #f0f0f0;
      }
      .toggle-row:last-child {
        border-bottom: none;
      }
      .toggle-label {
        font-weight: 600;
        font-size: 16px;
        color: #333;
      }
      .toggle-description {
        display: block;
        max-width: 34rem;
        margin-top: 4px;
        color: #555;
        font-size: 15px;
        font-weight: 400;
        line-height: 1.4;
        hyphens: auto;
      }
      .toggle {
        width: 48px;
        height: 44px;
        border: none;
        border-radius: 22px;
        background: #ccc;
        position: relative;
        cursor: pointer;
        transition: background 0.2s;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .toggle.on {
        background: #005fcc;
      }
      .toggle:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 3px;
      }
      .toggle-thumb {
        position: absolute;
        top: 12px;
        left: 4px;
        width: 20px;
        height: 20px;
        background: #fff;
        border-radius: 50%;
        box-shadow: 0 1px 4px rgba(0,0,0,0.2);
        transition: transform 0.2s;
        pointer-events: none;
      }
      .toggle.on .toggle-thumb {
        transform: translateX(20px);
      }

      .range-row,
      .select-row,
      .info-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 10px 0;
        color: #333;
        font-size: 15px;
        font-weight: 600;
      }
      .range-row {
        flex-wrap: wrap;
      }
      .range-row span {
        display: flex;
        justify-content: space-between;
        width: 100%;
      }
      .range-controls {
        display: grid;
        grid-template-columns: minmax(44px, 1fr) 44px 44px;
        align-items: center;
        gap: 8px;
        width: 100%;
      }
      .range-control {
        width: 100%;
        min-height: 44px;
        accent-color: #005fcc;
      }
      .select-row select,
      .timer-settings input {
        min-height: 44px;
        max-width: 62%;
        padding: 6px 8px;
        border: 1px solid #767676;
        border-radius: 6px;
        background: #fff;
        color: #222;
        font: inherit;
      }
      .action-row {
        display: flex;
        gap: 8px;
        margin: 8px 0;
      }
      .speech-hint {
        margin: 0 0 10px;
        color: #555;
        font-size: 15px;
        line-height: 1.4;
      }
      .action-btn,
      .reset-all-btn {
        min-height: 44px;
        padding: 8px 12px;
        border: 1px solid #005fcc;
        border-radius: 6px;
        background: #fff;
        color: #004b9b;
        font: inherit;
        font-weight: 700;
        cursor: pointer;
      }
      .action-btn {
        flex: 1;
      }
      .reset-all-btn {
        width: 100%;
        margin-top: 16px;
      }
      .action-btn:hover,
      .reset-all-btn:hover {
        background: #edf5ff;
      }
      .action-btn:focus-visible,
      .reset-all-btn:focus-visible,
      .range-control:focus-visible,
      .select-row select:focus-visible,
      .timer-settings input:focus-visible,
      .calm-notice button:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 2px;
      }
      .timer-settings {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(112px, 128px);
        align-items: center;
        gap: 8px;
        padding: 8px 0;
      }
      .timer-settings label {
        font-size: 15px;
        font-weight: 600;
      }
      .timer-settings input {
        max-width: none;
        width: 100%;
      }
      .timer-duration-input {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
        align-items: center;
        gap: 4px;
      }
      .timer-duration-input input {
        min-width: 0;
        padding-inline: 4px;
        text-align: center;
      }
      .timer-duration-separator {
        font-size: 18px;
        font-variant-numeric: tabular-nums;
      }
      .inline-status {
        min-height: 24px;
        color: #333;
        font-size: 14px;
      }
      .timer-floating-status {
        position: fixed;
        top: 16px;
        right: 16px;
        z-index: 999999;
        display: flex;
        align-items: center;
        gap: 10px;
        max-width: calc(100vw - 32px);
        padding: 10px 14px;
        border: 1px solid #005fcc;
        border-radius: 8px;
        background: #fff;
        color: #172033;
        font-size: 18px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        line-height: 1.4;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
        pointer-events: none;
      }
      .timer-floating-status button {
        pointer-events: auto;
      }
      .timer-floating-status .timer-floating-pause {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: 0 0 auto;
        width: 44px;
        min-width: 44px;
        min-height: 44px;
        padding: 0;
      }
      .calm-notice {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        margin: 8px 0;
        padding: 8px 10px;
        border-left: 3px solid #005fcc;
        background: #eef5fc;
        color: #222;
        font-size: 14px;
      }
      .calm-notice button {
        min-height: 44px;
        border: 0;
        background: transparent;
        color: #004b9b;
        font: inherit;
        font-weight: 700;
        cursor: pointer;
      }
      .calm-notice.assertive {
        border-left-color: #9b1c1c;
        background: #fff0f0;
      }
      .page-outline {
        max-height: 220px;
        overflow: auto;
        border-left: 2px solid #c5d7eb;
        padding: 4px 0 4px 12px;
      }
      .page-outline a {
        display: block;
        padding: 6px 0;
        color: #004b9b;
        text-decoration: underline;
        overflow-wrap: anywhere;
      }
      .page-outline a.current {
        border-radius: 4px;
        background: #e6f0ff;
        color: #003b7a;
        font-weight: 700;
        text-decoration-thickness: 2px;
      }
      .profile-disclosure {
        margin: 16px 0;
        border: 1px solid #aebdce;
        border-radius: 6px;
        background: #fff;
      }
      .profile-disclosure summary {
        min-height: 48px;
        padding: 12px;
        color: #222;
        font-size: 16px;
        font-weight: 700;
        cursor: pointer;
      }
      .profile-disclosure summary:focus-visible {
        outline: 3px solid #ff6600;
        outline-offset: 2px;
      }
      .profile-settings-content {
        padding: 0 12px 12px;
      }
      .reading-aids-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;
        align-items: start;
      }
      .reading-aids-grid > .section-label {
        margin: 14px 0 2px;
        padding-bottom: 6px;
        border-bottom: 1px solid #d5dee8;
        color: #526173;
        font-size: 14px;
      }
      .reading-aids-grid > .toggle-row,
      .reading-aids-grid > .select-row {
        min-width: 0;
        box-sizing: border-box;
        margin: 0;
        padding: 10px;
        border: 1px solid #e3e8ef;
        border-radius: 8px;
        background: #f8fafc;
      }
      .reading-aids-grid > .select-row {
        grid-column: 1 / -1;
      }
      .reading-aids-grid > .toggle-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        min-height: 56px;
      }
      .reading-aids-grid > .range-row,
      .reading-aids-grid > .info-row {
        padding: 10px;
        border: 1px solid #e3e8ef;
        border-radius: 8px;
        background: #f8fafc;
      }
      .reading-aids-grid > .link-highlight-setting {
        grid-column: 1 / -1;
      }
      .reading-aids-grid .link-highlight-setting .toggle-label {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .reading-aids-grid .toggle-label {
        display: block;
        flex: 1;
        width: auto;
        min-width: 0;
        overflow-wrap: normal;
        hyphens: auto;
        font-size: 14px;
        line-height: 1.4;
      }
      .link-highlight-description {
        color: #526173;
        font-size: 14px;
        font-weight: 400;
        line-height: 1.4;
      }
      .link-highlight-setting .toggle-label,
      .link-highlight-description {
        font-size: 16px;
      }
      .reading-aids-grid > .section-label,
      .reading-aids-grid > .range-row,
      .reading-aids-grid > .action-row,
      .reading-aids-grid > .inline-status,
      .reading-aids-grid > .info-row,
      .reading-aids-grid > .page-outline,
      .reading-aids-grid > #timer-controls {
        grid-column: 1 / -1;
      }
      .reading-aids-grid > .select-row {
        flex-direction: column;
        align-items: stretch;
        gap: 4px;
      }
      .reading-aids-grid > .select-row span {
        min-width: 0;
        overflow-wrap: anywhere;
        font-size: 14px;
        line-height: 1.35;
      }
      .reading-aids-grid > .select-row select {
        width: 100%;
        max-width: none;
        min-width: 0;
        box-sizing: border-box;
      }
      @media (max-width: 480px) {
        .reading-progress-label {
          top: 120px;
          right: 12px;
          left: auto;
        }
      }

      @media (max-width: 768px) {
        .panel {
          width: min(380px, calc(100vw - 32px - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px)));
          max-height: min(80dvh, calc(100dvh - 32px - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px)));
        }
      }

      :host([data-dark-theme]) {
        --panel-neutral-text: #fff;
        color: #f1f5f9;
        color-scheme: dark;
      }
      :host([data-dark-theme]) .panel {
        background: #242424;
        border-color: #4a4a4a;
        color: #f1f5f9;
      }
      :host([data-dark-theme]) .panel-header {
        background: #303030;
        border-bottom-color: #4a4a4a;
      }
      :host([data-dark-theme]) .settings-search {
        border-color: #5a5a5a;
        background: #1c1c1c;
        color: #cbd5e1;
      }
      :host([data-dark-theme]) .settings-search input {
        color: #f1f5f9;
      }
      :host([data-dark-theme]) .settings-search input::placeholder {
        color: #aeb8c6;
      }
      :host([data-dark-theme]) .view-mode-switch {
        background: #181818;
      }
      :host([data-dark-theme]) .view-mode-btn {
        border-color: #5a5a5a;
        background: #242424;
        color: #cbd5e1;
      }
      :host([data-dark-theme]) .view-mode-btn.active {
        border-color: #93c5fd;
        background: #505050;
        color: #fff;
      }
      :host([data-dark-theme]) .panel-title,
      :host([data-dark-theme]) .stepper-value {
        color: #f1f5f9;
      }
      :host([data-dark-theme]) .icon-btn {
        color: #cbd5e1;
      }
      :host([data-dark-theme]) .icon-btn:hover,
      :host([data-dark-theme]) .tabs,
      :host([data-dark-theme]) .profile-btn,
      :host([data-dark-theme]) .contrast-btn,
      :host([data-dark-theme]) .stepper-btn,
      :host([data-dark-theme]) .align-btn,
      :host([data-dark-theme]) .reading-aids-grid > .toggle-row,
      :host([data-dark-theme]) .reading-aids-grid > .select-row,
      :host([data-dark-theme]) .reading-aids-grid > .range-row,
      :host([data-dark-theme]) .reading-aids-grid > .info-row {
        background: #383838;
      }
      :host([data-dark-theme]) .simple-view-options .range-row,
      :host([data-dark-theme]) .simple-view-options .toggle-row {
        border-color: #4a4a4a;
        background: #383838;
      }
      :host([data-dark-theme]) .icon-btn:hover {
        background: #4a4a4a;
      }
      :host([data-dark-theme]) .tabs {
        background: #181818;
      }
      :host([data-dark-theme]) .tab,
      :host([data-dark-theme]) .section-label,
      :host([data-dark-theme]) .profile-name,
      :host([data-dark-theme]) .contrast-btn,
      :host([data-dark-theme]) .stepper-btn,
      :host([data-dark-theme]) .align-btn,
      :host([data-dark-theme]) .toggle-label,
      :host([data-dark-theme]) .toggle-description,
      :host([data-dark-theme]) .range-row,
      :host([data-dark-theme]) .select-row,
      :host([data-dark-theme]) .info-row,
      :host([data-dark-theme]) .timer-settings label,
      :host([data-dark-theme]) .inline-status {
        color: #cbd5e1;
      }
      :host([data-dark-theme]) .timer-floating-status {
        border-color: #93c5fd;
        background: #242424;
        color: #f1f5f9;
      }
      :host([data-dark-theme]) .tab:hover {
        color: #f1f5f9;
      }
      :host([data-dark-theme]) .tab.active,
      :host([data-dark-theme]) .profile-btn.active,
      :host([data-dark-theme]) .contrast-btn.active,
      :host([data-dark-theme]) .align-btn.active {
        background: #505050;
        color: #fff;
      }
      :host([data-dark-theme]) .profile-btn,
      :host([data-dark-theme]) .contrast-btn,
      :host([data-dark-theme]) .stepper-btn,
      :host([data-dark-theme]) .align-btn {
        border-color: #5a5a5a;
      }
      :host([data-dark-theme]) .profile-btn:hover,
      :host([data-dark-theme]) .stepper-btn:hover {
        background: #4a4a4a;
      }
      :host([data-dark-theme]) .toggle-row {
        border-bottom-color: #475569;
      }
      :host([data-dark-theme]) .stepper-btn.reset {
        background: transparent;
      }
      :host([data-dark-theme]) .stepper-btn.reset:hover {
        background: #450a0a;
      }
      :host([data-dark-theme]) .select-row select,
      :host([data-dark-theme]) .timer-settings input {
        background: #1c1c1c;
        border-color: #5a5a5a;
        color: #f1f5f9;
      }
      :host([data-dark-theme]) .action-btn,
      :host([data-dark-theme]) .reset-all-btn {
        background: #242424;
        color: #e0e0e0;
      }
      :host([data-dark-theme]) .action-btn:hover,
      :host([data-dark-theme]) .reset-all-btn:hover {
        background: #4a4a4a;
        color: #fff;
      }
      :host([data-dark-theme]) .calm-notice {
        background: #333;
        color: #f0f0f0;
      }
      :host([data-dark-theme]) .calm-notice button,
      :host([data-dark-theme]) .page-outline a {
        color: #e0e0e0;
      }
      :host([data-dark-theme]) .page-outline a.current {
        background: #383838;
        color: #93c5fd;
      }
      :host([data-dark-theme]) .calm-notice.assertive {
        background: #450a0a;
      }
      :host([data-dark-theme]) .page-outline {
        border-left-color: #5a5a5a;
      }
      :host([data-dark-theme]) .profile-disclosure {
        background: #292929;
        border-color: #5a5a5a;
      }
      :host([data-dark-theme]) .profile-disclosure summary {
        color: #f1f5f9;
      }
      :host([data-dark-theme]) .reading-aids-grid > .toggle-row,
      :host([data-dark-theme]) .reading-aids-grid > .select-row,
      :host([data-dark-theme]) .reading-aids-grid > .range-row,
      :host([data-dark-theme]) .reading-aids-grid > .info-row {
        border-color: #4a4a4a;
      }
      :host([data-dark-theme]) .reading-aids-grid > .section-label {
        border-bottom-color: #4a4a4a;
      }
      :host([data-dark-theme]) .link-highlight-description {
        color: #bdbdbd;
      }

      .panel :is(
        .icon-btn,
        .panel-title,
        .view-mode-btn:not(.active),
        .settings-search,
        .settings-search input,
        .settings-search-empty,
        .tab:not(.active),
        .section-label,
        .profile-name,
        .contrast-btn:not(.active),
        .stepper-btn,
        .stepper-value,
        .align-btn:not(.active),
        .toggle-label,
        .toggle-description,
        .range-row,
        .select-row,
        .info-row,
        .speech-hint,
        .timer-settings label,
        .inline-status,
        .calm-notice,
        .profile-disclosure summary,
        .link-highlight-description
      ) {
        color: var(--panel-neutral-text);
      }
      .panel .settings-search input::placeholder {
        color: var(--panel-neutral-text);
      }
      :host([data-dark-theme]) .panel .settings-search input::placeholder,
      :host([data-dark-theme]) .panel .action-btn,
      :host([data-dark-theme]) .panel .reset-all-btn,
      :host([data-dark-theme]) .panel .calm-notice button,
      :host([data-dark-theme]) .panel .page-outline a:not(.current) {
        color: var(--panel-neutral-text);
      }

      @media (max-width: 420px) {
        .profile-grid,
        .contrast-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .panel-body {
          padding: 14px 12px 18px;
        }
        .panel-header {
          padding: 12px;
        }
      }
    `;
}
