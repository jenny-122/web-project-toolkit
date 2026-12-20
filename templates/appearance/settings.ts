const themeOptions = [
  { value: "periwinkle", label: "Periwinkle" },
  { value: "catppuccin", label: "Catppuccin" },
  { value: "nord", label: "Nord" },
] as const;

const appearanceOptions = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

const fontOptions = [
  { value: "arial", label: "Arial" },
  { value: "atkinson", label: "Atkinson Hyperlegible Next" },
  { value: "jetbrains-nerd", label: "JetBrainsMono Nerd Font" },
] as const;

const highlightOptions = [
  { value: "periwinkle", label: "Pastel periwinkle" },
  { value: "blue", label: "Pastel blue" },
  { value: "pink", label: "Cool pastel pink" },
  { value: "matcha", label: "Pastel matcha green" },
  { value: "aqua", label: "Pastel aqua" },
] as const;

type Theme = (typeof themeOptions)[number]["value"];
type Appearance = (typeof appearanceOptions)[number]["value"];
type Font = (typeof fontOptions)[number]["value"];
type Highlight = (typeof highlightOptions)[number]["value"];

type Settings = {
  theme: Theme;
  appearance: Appearance;
  font: Font;
  highlight: Highlight;
};

type Options = {
  storageKey: string;
  showHighlight?: boolean;
  defaults?: Partial<Settings>;
};

const defaultSettings: Settings = {
  theme: "periwinkle",
  appearance: "system",
  font: "arial",
  highlight: "periwinkle",
};

type Option<T extends string> = { value: T; label: string };

type Mount = {
  storageKey: string;
  update: () => void;
  destroy: () => void;
};

type DocumentAppearance = {
  settings: Settings;
  mounts: Map<HTMLElement, Mount>;
};

const documentAppearance = new WeakMap<Document, DocumentAppearance>();
let nextMountId = 0;

const settingsIcon = `
  <svg class="appearance-icon" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
       stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="3"></circle>
    <path d="M12 2.75v2.1M12 19.15v2.1M2.75 12h2.1M19.15 12h2.1"></path>
    <path d="M5.46 5.46l1.49 1.49M17.05 17.05l1.49 1.49"></path>
    <path d="M18.54 5.46l-1.49 1.49M6.95 17.05l-1.49 1.49"></path>
    <circle cx="12" cy="12" r="6.2"></circle>
  </svg>
`;

const sunIcon = `
  <svg class="appearance-icon" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
       aria-hidden="true">
    <circle cx="12" cy="12" r="3.5"></circle>
    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2"></path>
    <path d="M5.28 5.28l1.42 1.42M17.3 17.3l1.42 1.42"></path>
    <path d="M18.72 5.28L17.3 6.7M6.7 17.3l-1.42 1.42"></path>
  </svg>
`;

const moonIcon = `
  <svg class="appearance-icon" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="1.8" stroke-linecap="round"
       stroke-linejoin="round" aria-hidden="true">
    <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z"></path>
  </svg>
`;

function optionValue<T extends string>(
  options: readonly Option<T>[], value: unknown, fallback: T,
): T {
  return options.find(option => option.value === value)?.value ?? fallback;
}

function renderOptions(options: readonly Option<string>[]): string {
  return options.map(({ value, label }) => `<option value="${value}">${label}</option>`).join("");
}

function loadSettings(storage: Storage | undefined, options: Options): Settings {
  let saved: unknown = null;

  try {
    saved = JSON.parse(storage?.getItem(options.storageKey) ?? "null");
  } catch {
    // stored preferences may be unavailable or invalid
  }

  return normalizeAppearanceSettings(saved, options.defaults);
}

export function normalizeAppearanceSettings(values: unknown, defaults?: Partial<Settings>): Settings {
  const saved = values && typeof values === "object" ? values as Partial<Settings> : null;
  return {
    theme: optionValue(themeOptions, saved?.theme, optionValue(themeOptions, defaults?.theme, defaultSettings.theme)),
    appearance: optionValue(appearanceOptions, saved?.appearance, optionValue(appearanceOptions, defaults?.appearance, defaultSettings.appearance)),
    font: optionValue(fontOptions, saved?.font, optionValue(fontOptions, defaults?.font, defaultSettings.font)),
    highlight: optionValue(highlightOptions, saved?.highlight, optionValue(highlightOptions, defaults?.highlight, defaultSettings.highlight)),
  };
}

export function mountAppearanceSettings(host: HTMLElement, options: Options): { destroy: () => void } {
  const doc = host.ownerDocument;
  const view = doc.defaultView!;
  documentAppearance.get(doc)?.mounts.get(host)?.destroy();

  let storage: Storage | undefined;
  try {
    storage = view.localStorage;
  } catch {
    // storage may be blocked by the browser
  }

  let shared = documentAppearance.get(doc);
  if (!shared) {
    shared = { settings: loadSettings(storage, options), mounts: new Map() };
    documentAppearance.set(doc, shared);
  }

  const { settings, mounts } = shared;
  const { showHighlight = false } = options;
  const systemDark = view.matchMedia("(prefers-color-scheme: dark)");
  const listeners = new AbortController();
  const signal = listeners.signal;

  // keep label and aria references unique across mounts
  let prefix: string;
  const fields = ["panel", "theme", "mode", "font", "highlight"];
  do {
    prefix = `appearance-${++nextMountId}`;
  } while (fields.some(field => doc.getElementById(`${prefix}-${field}`)));

  const highlightControl = showHighlight
    ? `<label for="${prefix}-highlight">Highlight</label>
       <select id="${prefix}-highlight">${renderOptions(highlightOptions)}</select>`
    : "";

  host.innerHTML = `
    <div class="appearance-controls">
      <button class="appearance-button appearance-settings-button" type="button"
              aria-label="Settings" aria-controls="${prefix}-panel"
              aria-expanded="false">${settingsIcon}</button>
      <button class="appearance-button appearance-toggle" type="button"
              aria-label="Switch to dark mode">${moonIcon}</button>
      <div class="appearance-panel" id="${prefix}-panel" hidden>
        <label for="${prefix}-theme">Theme</label>
        <select id="${prefix}-theme">${renderOptions(themeOptions)}</select>
        <label for="${prefix}-mode">Appearance</label>
        <select id="${prefix}-mode">${renderOptions(appearanceOptions)}</select>
        <label for="${prefix}-font">Font</label>
        <select id="${prefix}-font">${renderOptions(fontOptions)}</select>
        ${highlightControl}
      </div>
    </div>`;

  const controls = host.querySelector<HTMLElement>(".appearance-controls")!;
  const button = controls.querySelector<HTMLButtonElement>(".appearance-settings-button")!;
  const toggle = controls.querySelector<HTMLButtonElement>(".appearance-toggle")!;
  const panel = controls.querySelector<HTMLElement>(".appearance-panel")!;
  const theme = panel.querySelector<HTMLSelectElement>(`#${prefix}-theme`)!;
  const mode = panel.querySelector<HTMLSelectElement>(`#${prefix}-mode`)!;
  const font = panel.querySelector<HTMLSelectElement>(`#${prefix}-font`)!;
  const highlight = panel.querySelector<HTMLSelectElement>(`#${prefix}-highlight`);

  const currentMode = (): "light" | "dark" => {
    if (settings.appearance === "system") {
      return systemDark.matches ? "dark" : "light";
    }

    return settings.appearance;
  };

  const update = (): void => {
    doc.documentElement.dataset.theme = settings.theme;
    doc.documentElement.dataset.mode = currentMode();
    doc.documentElement.dataset.font = settings.font;
    doc.documentElement.dataset.highlight = settings.highlight;
    theme.value = settings.theme;
    mode.value = settings.appearance;
    font.value = settings.font;
    if (highlight) highlight.value = settings.highlight;
    const dark = currentMode() === "dark";
    toggle.innerHTML = dark ? moonIcon : sunIcon;
    toggle.setAttribute(
      "aria-label",
      dark ? "Switch to light mode" : "Switch to dark mode",
    );
  };

  const save = (): void => {
    for (const key of new Set([...mounts.values()].map(mount => mount.storageKey))) {
      try {
        storage?.setItem(key, JSON.stringify(settings));
      } catch {
        // settings still apply for this visit
      }
    }
    for (const mount of mounts.values()) mount.update();
  };

  const close = (): void => {
    panel.hidden = true;
    button.setAttribute("aria-expanded", "false");
  };

  button.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    button.setAttribute("aria-expanded", String(!panel.hidden));
  }, { signal });

  doc.addEventListener("click", (event) => {
    if (event.target instanceof view.Node && !host.contains(event.target)) close();
  }, { signal });

  doc.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || panel.hidden) return;
    close();
    button.focus();
  }, { signal });

  theme.addEventListener("change", () => { settings.theme = theme.value as Theme; save(); }, { signal });
  mode.addEventListener("change", () => { settings.appearance = mode.value as Appearance; save(); }, { signal });
  font.addEventListener("change", () => { settings.font = font.value as Font; save(); }, { signal });
  highlight?.addEventListener("change", () => {
    settings.highlight = highlight.value as Highlight;
    save();
  }, { signal });

  toggle.addEventListener("click", () => {
    settings.appearance = currentMode() === "dark" ? "light" : "dark";
    save();
  }, { signal });

  systemDark.addEventListener("change", () => {
    if (settings.appearance === "system") update();
  }, { signal });

  const destroy = (): void => {
    if (signal.aborted) return;
    listeners.abort();
    controls.remove();
    mounts.delete(host);
    if (!mounts.size) documentAppearance.delete(doc);
  };

  mounts.set(host, { storageKey: options.storageKey, update, destroy });
  update();
  return { destroy };
}
