/**
 * YOUR BRAND, IN ONE PLACE
 *
 * WHAT: the name, logo, colours and font that the whole page uses.
 * WHY:  with everything here, a rebrand means editing this file only. You never
 *       have to hunt through the HTML or CSS.
 * HOW:  applyBrand() runs once when the page opens. It copies each colour into a
 *       CSS variable (for example --brand-primary), and index.css reads those.
 */
export const BRAND = {
  /** Shown in the header, in the browser tab and in downloaded file names. */
  name: 'AI Visualiser',

  /**
   * Logo path. Put the file in a folder called "public" and write its name here,
   * for example '/logo.svg'. Leave it empty to show the name only.
   */
  logo: '',

  colours: {
    /** Generate button, selected tools. White text must be readable on it. */
    primary: '#4A4E5C',
    /** Text and icons that sit on top of the primary colour. */
    onPrimary: '#FFFFFF',
    /** Main text and icons. */
    text: '#2F323C',
    /** Less important text, such as labels and hints. */
    mutedText: '#5F6372',
    /** Page background. */
    background: '#E6E6EA',
    /** Toolbars, panels and buttons. */
    surface: '#F8F8FA',
    /** Thin lines around panels. */
    border: '#C7C7D1',
  },

  /** Any font installed on the computer or loaded in index.tsx. */
  font: "'Roboto', sans-serif",
};

/** The brand name in a form that is safe for file names: "AI Visualiser" becomes "ai-visualiser". */
export const brandFileName =
  BRAND.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'sketch';

/** Copies the brand values onto the page. */
export function applyBrand() {
  const style = document.documentElement.style;
  const { colours } = BRAND;
  style.setProperty('--brand-primary', colours.primary);
  style.setProperty('--brand-on-primary', colours.onPrimary);
  style.setProperty('--brand-text', colours.text);
  style.setProperty('--brand-muted-text', colours.mutedText);
  style.setProperty('--brand-background', colours.background);
  style.setProperty('--brand-surface', colours.surface);
  style.setProperty('--brand-border', colours.border);
  style.setProperty('--brand-font', BRAND.font);

  document.title = BRAND.name;
  document.getElementById('brand-name')!.textContent = BRAND.name;

  const logo = document.getElementById('brand-logo') as HTMLImageElement;
  if (BRAND.logo) {
    logo.src = BRAND.logo;
    logo.classList.remove('hidden');
  }
}
