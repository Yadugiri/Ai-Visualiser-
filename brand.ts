/**
 * YOUR BRAND, IN ONE PLACE
 *
 * WHAT: the name, logo letter, colours and font that the whole page uses.
 * WHY:  with everything here, a rebrand means editing this file only. You never
 *       have to hunt through the HTML or CSS.
 * HOW:  applyBrand() runs once when the page opens. It copies each colour into a
 *       CSS variable (for example --accent), and index.css reads those.
 *
 * The values and their names come from Yadu's brand folder (BRAND.md and brand.css).
 * Brand rules to keep: one blue only, light mode only, pill buttons, thin lines.
 */
export const BRAND = {
  /** Shown in the header, in the browser tab and in downloaded file names. */
  name: 'Neural Sketch',
  /** The letter in the blue square, and in the browser tab icon. */
  logoLetter: 'N',

  colours: {
    /** The one blue: the main button, links and highlights. */
    accent: '#0071e3',
    /** The main button under the pointer. */
    'accent-hover': '#005bb8',
    /** Blue tint: selected tools and focus rings. */
    'accent-soft': '#e6f0fc',
    /** Text on top of the blue. */
    'accent-ink': '#ffffff',
    /** Page background. */
    bg: '#f2f2f4',
    /** Cards, toolbars and inputs. */
    surface: '#ffffff',
    /** Soft grey fill under the pointer. */
    'surface-2': '#efefef',
    /** Thin lines. */
    line: '#e2e2e6',
    'line-strong': '#c9c9cf',
    /** Headings and body text. */
    text: '#0f1012',
    /** Supporting text. */
    'text-2': '#4a4c52',
    /** Problems and buttons that delete. */
    err: '#c43c3c',
  },

  /** The font is loaded at the top of index.tsx. */
  font: "'Inter Tight Variable', 'Inter Tight', 'Inter', system-ui, sans-serif",
};

/** The brand name in a form that is safe for file names: "Neural Sketch" becomes "neural-sketch". */
export const brandFileName =
  BRAND.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'sketch';

/** Copies the brand values onto the page. */
export function applyBrand() {
  const style = document.documentElement.style;
  for (const [name, value] of Object.entries(BRAND.colours)) {
    style.setProperty(`--${name}`, value);
  }
  style.setProperty('--font', BRAND.font);

  document.title = BRAND.name;
  document.getElementById('brand-mark')!.textContent = BRAND.logoLetter;
  document.getElementById('brand-name')!.textContent = BRAND.name;

  // Draw the tab icon from the same letter and blue, so there is no image file to keep in step
  const { accent, 'accent-ink': ink } = BRAND.colours;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="${accent}"/><text x="16" y="22" text-anchor="middle" font-family="sans-serif" font-size="17" font-weight="500" fill="${ink}">${BRAND.logoLetter}</text></svg>`;
  const icon = document.createElement('link');
  icon.rel = 'icon';
  icon.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  document.head.append(icon);
}
