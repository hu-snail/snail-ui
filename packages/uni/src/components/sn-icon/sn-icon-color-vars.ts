/**
 * sn-icon MP fallback color resolution (AUI-UNI-FB-023).
 *
 * The MP data-URL `<image>` needs a **concrete** stroke color baked into the
 * SVG document — `currentColor` / `var()` cannot cross the image boundary.
 * The primary resolver (`useMpIconColor`, sn-icon-mp.ts) reads the real
 * cascade through a `createSelectorQuery().fields({ computedStyle: ['color'] })`
 * probe, which works when the host's query bridge is healthy.
 *
 * On uni-app x MP builds the query bridge **silently stops answering** under
 * load — every selector query callback (node rects, computedStyle, even
 * `selectViewport`) never fires, with no error and no console trace, while
 * plain async APIs keep working. When that happens the probe exhausts its
 * retry budget and used to fall to the near-black ink, so icons rendered
 * dark until some later re-entry re-probed successfully — the flaky "some
 * icons are black" report (AUI-UNI-FB-023).
 *
 * This module is the query-free fallback: it resolves **CSS variable
 * references** (the `var(--sn-mp-color-*)` / `var(--aui-color-*)` values
 * components put in their `color` props and CSS) to the literal palette
 * values that the token layers (`@snui/tokens-mp` aliases + the static
 * stylesheet + `.sn-theme-dark`) actually declare. Values are duplicated
 * here on purpose: mini-program components cannot read CSS variables from
 * JS, and importing the token packages' CSS at runtime is impossible — the
 * mirror is the only channel. Keep it in sync with those layers.
 *
 * Internal helper (AGENTS.md §15): not exported from the package barrel.
 */

/**
 * The effective theme of the subtree an icon renders in. Mirrors
 * sn-config-provider's `theme` prop (`.sn-theme-dark` class on its root).
 */
export type SnIconThemeMode = 'light' | 'dark';

/**
 * Literal values for the CSS variables that reach an icon's inherited
 * `color`, per theme. Sources of truth:
 *
 * - light: `packages/uni/dist/styles/index.css` semantic block +
 *   `tokens-mp` aliases (`--sn-mp-color-*` → the same hex).
 * - dark: `sn-config-provider` `.sn-theme-dark` block (the values it
 *   re-declares) + the static stylesheet's `[data-theme='dark']` block.
 *
 * Brand / feedback hues keep their identity across themes (the dark block
 * re-declares only neutrals and surfaces), so they appear once.
 */
const SN_ICON_COLOR_VARS: Record<string, string> = {
  // text tokens
  '--sn-mp-color-text-primary': '#18181b',
  '--sn-mp-color-text-secondary': '#71717a',
  '--sn-mp-color-text-tertiary': '#a1a1aa',
  '--sn-mp-color-text-disabled': '#d4d4d8',
  '--sn-mp-color-text-on-primary': '#ffffff',
  '--sn-mp-color-text-inverse': '#fafafa',
  // surfaces
  '--sn-mp-color-background-surface': '#ffffff',
  '--sn-mp-color-background-solid': '#ffffff',
  '--sn-mp-color-background-elevated': '#ffffff',
  // borders
  '--sn-mp-color-border-default': '#e4e4e7',
  // action / feedback hues (theme-invariant)
  '--sn-mp-color-action-primary': '#1677ff',
  '--sn-mp-color-feedback-success': '#10b981',
  '--sn-mp-color-feedback-warning': '#f59e0b',
  '--sn-mp-color-feedback-danger': '#ef4444',
  '--sn-mp-color-feedback-info': '#71717a',
  // aui semantic layer (web parity aliases)
  '--aui-color-text-primary': '#18181b',
  '--aui-color-text-on-primary': '#ffffff',
  '--aui-color-action-primary': '#1677ff',
  '--aui-color-feedback-success': '#10b981',
  '--aui-color-feedback-warning': '#f59e0b',
  '--aui-color-feedback-danger': '#ef4444',
  '--aui-color-feedback-info': '#71717a',
};

/**
 * The subset the dark theme re-declares to something other than the light
 * literal (`.sn-theme-dark` + `[data-theme='dark']`).
 */
const SN_ICON_COLOR_VARS_DARK: Record<string, string> = {
  '--sn-mp-color-text-primary': '#fafafa',
  '--sn-mp-color-text-secondary': '#a1a1aa',
  '--sn-mp-color-text-tertiary': '#71717a',
  '--sn-mp-color-text-disabled': '#52525b',
  '--sn-mp-color-background-surface': '#09090b',
  '--sn-mp-color-background-elevated': '#18181b',
  '--sn-mp-color-background-solid': '#000000',
  '--sn-mp-color-border-default': '#27272a',
  '--aui-color-text-primary': '#fafafa',
};

/**
 * Resolve a `color` value an icon receives (prop or inherited) into a
 * concrete paint color:
 *
 * 1. concrete values (hex / rgb / hsl / named few) pass through untouched;
 * 2. `var(--name[, fallback])` resolves through the literal table — first
 *    var in the chain wins (nesting `var(a, var(b))` unwraps recursively);
 * 3. anything else returns `null` so the caller keeps its own fallback.
 *
 * `currentColor` is intentionally NOT resolved here — it means "whatever
 * the cascade says", which only the probe can know.
 */
export function resolveIconColorVar(
  value: string,
  theme: SnIconThemeMode = 'light',
): string | null {
  const trimmed = value.trim();
  if (trimmed === '' || trimmed.toLowerCase() === 'currentcolor') return null;
  // Concrete colors go straight through (same predicate as sn-icon-mp).
  if (isConcreteIconColorLiteral(trimmed)) return trimmed;

  const varPattern = /var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\)[^()]*)*)\))?/g;
  let match: RegExpExecArray | null;
  let fallbackChain: string | null = null;
  while ((match = varPattern.exec(trimmed)) !== null) {
    const name = match[1] ?? '';
    const fallback = match[2]?.trim() ?? '';
    const table = theme === 'dark' ? { ...SN_ICON_COLOR_VARS, ...SN_ICON_COLOR_VARS_DARK } : SN_ICON_COLOR_VARS;
    const literal = table[name];
    if (literal !== undefined) return literal;
    if (fallback !== '') fallbackChain = fallback;
  }
  if (fallbackChain !== null && fallbackChain !== trimmed) {
    return resolveIconColorVar(fallbackChain, theme);
  }
  return null;
}

/** Mirror of sn-icon-mp's `isConcreteIconColor` (kept local to avoid a cycle). */
function isConcreteIconColorLiteral(value: string): boolean {
  return /^#[0-9a-fA-F]{3,8}$|^rgba?\(|^hsla?\(|^(transparent|white|black)$/i.test(value.trim());
}

/** Read-only view for tests / future consumers. */
export function snIconColorVarNames(): readonly string[] {
  return Object.keys(SN_ICON_COLOR_VARS);
}
