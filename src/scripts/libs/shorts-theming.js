import { wrapErrorHandler } from './errors/generic';
import { isWatchPageUrl } from './generic';
import { mainScript } from './messaging/content-main';
import {
  isDarkTheme,
  prefCookieToTheme,
  shortsThemeState as state,
  THEME_DARK,
  THEME_DEFAULT,
  THEME_LIGHT,
} from './theme-state';

// Enables the style corrections in content.scss for elements
// that YouTube does not restyle when only the theme of the document changes
const DARK_OVERRIDE_ATTRIBUTE = 'data-ambientlight-shorts-dark';
const MAX_CORRECTIONS = 5;
const HANDOVER_TIMEOUT = 3000; // ms

// Applies the "Appearance (theme)" setting while the shorts ambient light is
// active and restores the theme of YouTube afterwards.
// The watch page has its own theming (theming.js) that follows
// shortsThemeState while the shorts are in control
export default class ShortsTheming {
  corrections = 0;

  constructor() {
    this.update = wrapErrorHandler(this.update.bind(this), true);
    this.restore = wrapErrorHandler(this.restore.bind(this), true);
  }

  init() {
    // Corrects the theme when something else has changed it
    this.observer = new MutationObserver(
      wrapErrorHandler(
        function shortsThemeMutation() {
          if (!state.active || isDarkTheme() === state.toDark) return;
          if (this.corrections >= MAX_CORRECTIONS) return;

          this.corrections++;
          this.apply(state.toDark);
        }.bind(this),
        true,
      ),
    );
    this.observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['dark'],
    });

    // Appearance (theme) changes initiated by the YouTube menu or the device
    const updateYoutubeTheme = wrapErrorHandler(
      async function updateYoutubeTheme(cookieValue) {
        if (!state.active && !state.overridden) return;
        if (this.watchTheming) return; // It already tracks the YouTube theme

        const youtubeTheme = await prefCookieToTheme(cookieValue);
        state.youtubeTheme = youtubeTheme;
        if (state.active) {
          state.overridden = state.toDark !== (youtubeTheme === THEME_DARK);
        }
        this.updateOverrideAttribute();
      }.bind(this),
      true,
    );
    try {
      // Firefox does not support the cookieStore
      if (globalThis.cookieStore?.addEventListener) {
        cookieStore.addEventListener('change', (e) => {
          for (const change of e.changed) {
            if (change.name !== 'PREF') continue;

            updateYoutubeTheme(change.value);
          }
        });
      }
      matchMedia('(prefers-color-scheme: dark)').addEventListener(
        'change',
        () => updateYoutubeTheme(),
      );
    } catch (ex) {
      console.warn(
        'Failed to listen to YouTube theme changes while watching shorts',
        ex,
      );
    }
  }

  // The theming of the watch page, once it knows the YouTube theme
  get watchTheming() {
    const theming = window.ambientlight?.theming;
    return theming?.youtubeTheme === undefined ? undefined : theming;
  }

  getYoutubeTheme() {
    const watchTheming = this.watchTheming;
    if (watchTheming) return watchTheming.youtubeTheme;
    if (state.overridden) return state.youtubeTheme;
    return isDarkTheme() ? THEME_DARK : THEME_LIGHT;
  }

  // active: The shorts ambient light is enabled on a shorts page
  async update(active, { theme, enabled }) {
    clearTimeout(this.handoverTimeout);
    this.handoverTimeout = undefined;

    if (active && theme !== THEME_DEFAULT) {
      const youtubeTheme = this.getYoutubeTheme();
      if (!state.active) this.corrections = 0;
      state.youtubeTheme = youtubeTheme;
      state.toDark = theme === THEME_DARK;
      state.overridden = state.toDark !== (youtubeTheme === THEME_DARK);
      state.active = true;
      this.updateOverrideAttribute();

      await this.apply(state.toDark);
      return;
    }

    state.active = false;
    this.updateOverrideAttribute();
    if (!state.overridden) return;

    if (enabled && isWatchPageUrl()) {
      // Prevents a flash of the YouTube theme, because the ambient light of
      // the watch page is probably going to request the same theme.
      // Restore the theme later in case it was not requested
      this.handoverTimeout = setTimeout(this.restore, HANDOVER_TIMEOUT);
      return;
    }

    await this.restore();
  }

  async restore() {
    this.handoverTimeout = undefined;
    if (state.active || !state.overridden) return;

    const watchTheming = this.watchTheming;
    const toDark = watchTheming
      ? watchTheming.shouldBeDarkTheme()
      : state.youtubeTheme === THEME_DARK;
    await this.apply(toDark);
    if (state.active) return; // Returned to the shorts in the meantime

    state.overridden = false;
  }

  updateOverrideAttribute() {
    const html = document.documentElement;
    const overriddenToDark = state.active && state.overridden && state.toDark;
    if (html.hasAttribute(DARK_OVERRIDE_ATTRIBUTE) === overriddenToDark) return;

    html.toggleAttribute(DARK_OVERRIDE_ATTRIBUTE, overriddenToDark);
  }

  async apply(toDark) {
    if (isDarkTheme() === toDark) return;

    // The main script updates the theme of the masthead via this element
    const ytdAppElem = document.querySelector('ytd-app');
    if (ytdAppElem && ytdAppElem !== this.ytdAppElem) {
      this.ytdAppElem = ytdAppElem;
      ytdAppElem.dataset.ytalElem = 'ytd-app';
    }

    await mainScript.postAndReceiveMessage('update-theme', toDark);
  }
}
