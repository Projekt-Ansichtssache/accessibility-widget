(() => {
  'use strict';

  const STORAGE_KEY = 'accessibility-widget-motorik';
  const defaults = {
    targetSize: false,
    largeCursor: false,
    stickyFocus: false,
    reducedMotion: false,
  };

  let settings;
  try {
    settings = { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
  } catch {
    settings = { ...defaults };
  }

  const style = document.createElement('style');
  style.id = 'aw-motorik-styles';
  style.textContent = `
    .aw-motorik-button, .aw-motorik-button * { box-sizing: border-box; }
    #aw-motorik-toggle {
      position: fixed; right: 20px; bottom: 20px; z-index: 2147483646;
      width: 56px; height: 56px; border: 0; border-radius: 50%;
      background: #155eef; color: #fff; font: 700 24px/56px Arial, sans-serif;
      text-align: center; cursor: pointer; box-shadow: 0 4px 18px #0004;
    }
    #aw-motorik-panel {
      position: fixed; right: 20px; bottom: 86px; z-index: 2147483647;
      width: min(340px, calc(100vw - 40px)); padding: 16px;
      border: 1px solid #b8c2d1; border-radius: 12px; background: #fff;
      color: #101828; box-shadow: 0 12px 36px #0003; font: 16px/1.4 Arial, sans-serif;
    }
    #aw-motorik-panel[hidden] { display: none; }
    #aw-motorik-panel h2 { margin: 0 0 12px; font-size: 20px; }
    #aw-motorik-panel label {
      display: flex; align-items: center; gap: 10px;
      min-height: 48px; margin: 6px 0; padding: 8px 10px;
      border: 1px solid #d0d5dd; border-radius: 8px; cursor: pointer;
    }
    #aw-motorik-panel input { width: 22px; height: 22px; }
    body.aw-large-targets a, body.aw-large-targets button, body.aw-large-targets input,
    body.aw-large-targets select, body.aw-large-targets textarea, body.aw-large-targets [role="button"] {
      min-height: 44px !important; min-width: 44px !important;
    }
    body.aw-large-cursor, body.aw-large-cursor * { cursor: default !important; }
    body.aw-large-cursor { cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Cpath d='M8 2l28 24-14 3-7 13z' fill='white' stroke='black' stroke-width='3'/%3E%3C/svg%3E") 8 2, auto !important; }
    body.aw-sticky-focus :focus-visible { outline: 4px solid #ffb800 !important; outline-offset: 5px !important; }
  `;
  document.head.appendChild(style);

  const toggle = document.createElement('button');
  toggle.id = 'aw-motorik-toggle';
  toggle.className = 'aw-motorik-button';
  toggle.type = 'button';
  toggle.textContent = '♿';
  toggle.setAttribute('aria-label', 'Motorik-Einstellungen öffnen');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'aw-motorik-panel');

  const panel = document.createElement('aside');
  panel.id = 'aw-motorik-panel';
  panel.className = 'aw-motorik-button';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Motorik-Einstellungen');
  panel.innerHTML = `
    <h2>Motorik-Einstellungen</h2>
    <label><input type="checkbox" data-setting="targetSize"> Große Bedienelemente</label>
    <label><input type="checkbox" data-setting="largeCursor"> Großer Mauszeiger</label>
    <label><input type="checkbox" data-setting="stickyFocus"> Deutlicher Tastaturfokus</label>
    <label><input type="checkbox" data-setting="reducedMotion"> Animationen reduzieren</label>
  `;

  document.body.appendChild(toggle);
  document.body.appendChild(panel);

  const classes = {
    targetSize: 'aw-large-targets',
    largeCursor: 'aw-large-cursor',
    stickyFocus: 'aw-sticky-focus',
  };

  function apply() {
    Object.entries(classes).forEach(([key, className]) => {
      document.body.classList.toggle(className, Boolean(settings[key]));
    });

    if (settings.reducedMotion) {
      document.documentElement.style.scrollBehavior = 'auto';
      document.documentElement.classList.add('aw-reduced-motion');
    } else {
      document.documentElement.style.removeProperty('scroll-behavior');
      document.documentElement.classList.remove('aw-reduced-motion');
    }

    panel.querySelectorAll('[data-setting]').forEach(input => {
      input.checked = Boolean(settings[input.dataset.setting]);
    });
  }

  panel.addEventListener('change', event => {
    const input = event.target.closest('[data-setting]');
    if (!input) return;
    settings[input.dataset.setting] = input.checked;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    apply();
  });

  toggle.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
    }
  });

  apply();
})();
