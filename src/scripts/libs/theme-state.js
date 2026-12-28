import { getCookie } from './generic';

export const THEME_LIGHT = -1;
export const THEME_DEFAULT = 0;
export const THEME_DARK = 1;

export const isDarkTheme = () =>
  document.documentElement.getAttribute('dark') != null;

// The appearance (theme) that is selected in the YouTube menu
export const prefCookieToTheme = async (cookieValue) => {
  if (!cookieValue) {
    cookieValue = (await getCookie('PREF'))?.value || '';
  }

  let f6 = new URLSearchParams(cookieValue)?.get('f6') || null;
  if (f6 != null && /^[A-Fa-f0-9]+$/.test(f6)) {
    f6 = parseInt(f6, 16);
  }
  f6 = f6 || 0;

  if (f6 & (1 << (165 % 31))) return THEME_DARK;
  if (f6 & (1 << (174 % 31))) return THEME_LIGHT;
  if (matchMedia('(prefers-color-scheme: dark)').matches) return THEME_DARK;
  return THEME_LIGHT;
};

// Shared between the theming of the watch page (theming.js)
// and the theming of the shorts page (shorts-theming.js),
// so that they never toggle the theme against each other
export const shortsThemeState = {
  // The shorts ambient light is visible and decides the theme
  active: false,
  // The theme that the shorts ambient light wants
  toDark: false,
  // The document has another theme than YouTube because of the shorts
  overridden: false,
  // The theme of YouTube while it is overridden
  youtubeTheme: undefined,
};
