import { wrapErrorHandler } from './errors/generic';
import { on } from './generic';
import SettingsConfig from './settings-config';
import { t, APP_NAME } from './i18n';
import { isShortsPageUrl } from './shorts-ambientlight';

// A settings button in the action bar next to the active short (like, comment, share...)
// that opens a small panel with the settings that the shorts ambient light uses.
// The watch page settings menu lives inside the watch page video player,
// which does not exist on the shorts page.

const BUTTON_CHECK_INTERVAL = 500; // ms
const STORE_DELAY = 300; // ms
const ACTION_BAR_SELECTOR = 'reel-action-bar-view-model';
const PANEL_MARGIN = 12; // px
const MASTHEAD_HEIGHT = 56; // px

const SLIDERS = [
  'spread',
  'blur2',
  'spreadFadeStart',
  'brightness',
  'contrast',
  'saturation',
];
const THEME_OPTIONS = [
  { value: -1, label: t('Light', '라이트') },
  { value: 0, label: t('Default', '기본') },
  { value: 1, label: t('Dark', '다크') },
];

// The brand mark: a rounded square with a play triangle cut out of it.
const ICON_PATH =
  'M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5ZM9.9 9.2Q9.9 8 10.94 8.6L16.03 11.5Q16.9 12 16.03 12.5L10.94 15.4Q9.9 16 9.9 14.8Z';

const svgNamespace = 'http://www.w3.org/2000/svg';
const createIcon = () => {
  const svg = document.createElementNS(svgNamespace, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '24');
  svg.setAttribute('height', '24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(svgNamespace, 'path');
  path.setAttribute('d', ICON_PATH);
  path.setAttribute('fill', 'currentColor');
  path.setAttribute('fill-rule', 'evenodd');
  svg.appendChild(path);
  return svg;
};

const createElem = (tagName, className, text) => {
  const elem = document.createElement(tagName);
  if (className) elem.className = className;
  if (text !== undefined) elem.textContent = text;
  return elem;
};

const getConfig = (name) =>
  SettingsConfig.find((setting) => setting.name === name);

const formatValue = (value, step) =>
  `${step < 1 ? Math.round(value * 10) / 10 : Math.round(value)}%`;

export default class ShortsSettingsPanel {
  inputs = {};
  storeTimeouts = {};

  // ambientlight: ShortsAmbientlight. Its settings are shown and changed
  // storage: Saves the changed settings, shared with the watch page
  constructor(ambientlight, storage) {
    this.ambientlight = ambientlight;
    this.storage = storage;
    this.checkButton = wrapErrorHandler(this.checkButton.bind(this));
  }

  init() {
    setInterval(this.checkButton, BUTTON_CHECK_INTERVAL);
    on(
      document,
      'yt-navigate-finish',
      () => {
        this.close();
        this.checkButton();
      },
      undefined,
      true,
    );
    this.checkButton();
  }

  get settings() {
    return this.ambientlight.settings;
  }

  // The action bar is re-rendered by YouTube when another short becomes active
  checkButton() {
    if (!isShortsPageUrl()) {
      this.close();
      this.buttonElem?.remove();
      return;
    }

    if (!this.buttonElem) this.createButton();
    const actionBarElem = this.findActionBar();
    if (actionBarElem) {
      this.buttonElem.classList.remove('ytal-shorts-settings-button--floating');
      if (actionBarElem.lastElementChild !== this.buttonElem) {
        actionBarElem.appendChild(this.buttonElem);
      }
    } else {
      this.buttonElem.classList.add('ytal-shorts-settings-button--floating');
      if (this.buttonElem.parentElement !== document.body) {
        document.body.appendChild(this.buttonElem);
      }
    }

    if (this.isOpen) this.position();
  }

  // The visible action bar next to the active short
  findActionBar() {
    const videoElem = this.ambientlight.videoElem?.isConnected
      ? this.ambientlight.videoElem
      : document.querySelector('ytd-shorts video');
    const videoRect = videoElem?.getBoundingClientRect();
    const viewportCenter = window.innerHeight / 2;
    let found;
    let foundDistance = Infinity;
    for (const elem of document.querySelectorAll(
      `ytd-shorts ${ACTION_BAR_SELECTOR}`,
    )) {
      const rect = elem.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) continue;
      if (rect.bottom < 0 || rect.top > window.innerHeight) continue;

      const center = videoRect?.height
        ? videoRect.top + videoRect.height / 2
        : viewportCenter;
      const distance = Math.abs(rect.top + rect.height / 2 - center);
      if (distance >= foundDistance) continue;

      found = elem;
      foundDistance = distance;
    }
    return found;
  }

  createButton() {
    const buttonElem = createElem('div', 'ytal-shorts-settings-button');
    const button = createElem('button', 'ytal-shorts-settings-button__button');
    button.type = 'button';
    button.setAttribute('aria-label', t('Aura Play settings', 'Aura Play 설정'));
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-expanded', 'false');
    button.title = t('Aura Play settings', 'Aura Play 설정');
    button.appendChild(createIcon());
    buttonElem.appendChild(button);
    buttonElem.appendChild(
      createElem('span', 'ytal-shorts-settings-button__label', 'Aura'),
    );
    on(
      button,
      'click',
      (event) => {
        event.stopPropagation();
        if (this.isOpen) {
          this.close();
        } else {
          this.open();
        }
      },
      undefined,
      true,
    );
    this.button = button;
    this.buttonElem = buttonElem;
  }

  createPanel() {
    const panel = createElem('div', 'ytal-shorts-settings');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute(
      'aria-label',
      t('Aura Play settings for Shorts', 'Shorts용 Aura Play 설정'),
    );

    const header = createElem('div', 'ytal-shorts-settings__header');
    header.appendChild(
      createElem('div', 'ytal-shorts-settings__title', APP_NAME),
    );
    const closeButton = createElem(
      'button',
      'ytal-shorts-settings__close',
      '×',
    );
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', t('Close', '닫기'));
    on(closeButton, 'click', () => this.close(), undefined, true);
    header.appendChild(closeButton);
    panel.appendChild(header);

    // Enabled toggle
    const toggleRow = createElem(
      'label',
      'ytal-shorts-settings__row ytal-shorts-settings__row--toggle',
    );
    toggleRow.appendChild(
      createElem(
        'span',
        'ytal-shorts-settings__label',
        t('Glow around Shorts', 'Shorts에 빛 번짐 켜기'),
      ),
    );
    const toggle = createElem('input', 'ytal-shorts-settings__toggle');
    toggle.type = 'checkbox';
    on(
      toggle,
      'change',
      () => this.change('enableInShorts', toggle.checked),
      undefined,
      true,
    );
    toggleRow.appendChild(toggle);
    panel.appendChild(toggleRow);
    this.inputs.enableInShorts = { input: toggle };

    this.disabledNotice = createElem(
      'div',
      'ytal-shorts-settings__notice',
      t(
        'Aura Play is turned off in the video player settings on the video page.',
        '영상 페이지의 플레이어 설정에서 Aura Play가 꺼져 있습니다.',
      ),
    );
    panel.appendChild(this.disabledNotice);

    // Sliders
    for (const name of SLIDERS) {
      const config = getConfig(name);
      if (!config) continue;

      const row = createElem('label', 'ytal-shorts-settings__row');
      const labelRow = createElem('span', 'ytal-shorts-settings__label-row');
      labelRow.appendChild(
        createElem('span', 'ytal-shorts-settings__label', config.label),
      );
      const valueElem = createElem('span', 'ytal-shorts-settings__value');
      labelRow.appendChild(valueElem);
      row.appendChild(labelRow);

      const input = createElem('input', 'ytal-shorts-settings__range');
      input.type = 'range';
      input.min = config.min;
      input.max = name === 'spread' ? 200 : config.max; // 400% is too large to control on a vertical video
      input.step = config.step;
      on(
        input,
        'input',
        () => {
          const value = parseFloat(input.value);
          valueElem.textContent = formatValue(value, config.step);
          this.change(name, value);
        },
        undefined,
        true,
      );
      on(
        input,
        'dblclick',
        () => this.change(name, config.default, true),
        undefined,
        true,
      );
      row.appendChild(input);
      panel.appendChild(row);
      this.inputs[name] = { input, valueElem, config };
    }

    // Theme
    const themeConfig = getConfig('theme');
    const themeRow = createElem('div', 'ytal-shorts-settings__row');
    themeRow.appendChild(
      createElem(
        'span',
        'ytal-shorts-settings__label',
        themeConfig?.label ?? t('Page theme', '페이지 테마'),
      ),
    );
    const themeGroup = createElem('div', 'ytal-shorts-settings__segments');
    themeGroup.setAttribute('role', 'radiogroup');
    const themeButtons = THEME_OPTIONS.map(({ value, label }) => {
      const button = createElem(
        'button',
        'ytal-shorts-settings__segment',
        label,
      );
      button.type = 'button';
      button.setAttribute('role', 'radio');
      on(button, 'click', () => this.change('theme', value), undefined, true);
      themeGroup.appendChild(button);
      return { button, value };
    });
    themeRow.appendChild(themeGroup);
    panel.appendChild(themeRow);
    this.themeButtons = themeButtons;

    const footer = createElem('div', 'ytal-shorts-settings__footer');
    const resetButton = createElem(
      'button',
      'ytal-shorts-settings__reset',
      t('Reset', '초기화'),
    );
    resetButton.type = 'button';
    on(resetButton, 'click', () => this.reset(), undefined, true);
    footer.appendChild(
      createElem(
        'span',
        'ytal-shorts-settings__hint',
        t(
          'Same settings as on the video page. Double-click a slider to reset it.',
          '영상 페이지와 같은 설정을 씁니다. 슬라이더를 두 번 누르면 초기화됩니다.',
        ),
      ),
    );
    footer.appendChild(resetButton);
    panel.appendChild(footer);

    // Prevents the keyboard shortcuts of the shorts player
    // (arrow keys, space, etc.) while a setting is changed
    for (const type of ['keydown', 'keyup', 'keypress']) {
      on(
        panel,
        type,
        (event) => {
          if (type === 'keydown' && event.key === 'Escape') {
            this.close();
            this.button?.focus();
          }
          event.stopPropagation();
        },
        undefined,
        true,
      );
    }
    on(panel, 'click', (event) => event.stopPropagation(), undefined, true);

    this.onDocumentClick = wrapErrorHandler((event) => {
      if (this.panel?.contains(event.target)) return;
      if (this.buttonElem?.contains(event.target)) return;
      this.close();
    });
    this.onResize = wrapErrorHandler(() => this.position());

    this.panel = panel;
  }

  open() {
    if (!this.panel) this.createPanel();
    this.update();
    document.body.appendChild(this.panel);
    this.isOpen = true;
    this.button?.setAttribute('aria-expanded', 'true');
    this.buttonElem?.classList.add('ytal-shorts-settings-button--active');
    this.position();
    document.addEventListener('click', this.onDocumentClick, true);
    window.addEventListener('resize', this.onResize);
  }

  close() {
    if (!this.isOpen) return;

    this.isOpen = false;
    this.panel?.remove();
    this.button?.setAttribute('aria-expanded', 'false');
    this.buttonElem?.classList.remove('ytal-shorts-settings-button--active');
    document.removeEventListener('click', this.onDocumentClick, true);
    window.removeEventListener('resize', this.onResize);
  }

  // Next to the button, inside the viewport. Preferably on the right side,
  // so that the short and its ambient light stay visible while a setting is changed
  position() {
    if (!this.panel || !this.button) return;

    const buttonRect = this.button.getBoundingClientRect();
    const panelWidth = this.panel.offsetWidth;
    const panelHeight = this.panel.offsetHeight;
    const minTop = MASTHEAD_HEIGHT + PANEL_MARGIN;

    let left = buttonRect.right + PANEL_MARGIN;
    if (left + panelWidth > window.innerWidth - PANEL_MARGIN) {
      left = buttonRect.left - PANEL_MARGIN - panelWidth;
    }
    if (left < PANEL_MARGIN) {
      left = Math.max(
        PANEL_MARGIN,
        Math.min(
          window.innerWidth - panelWidth - PANEL_MARGIN,
          buttonRect.right - panelWidth,
        ),
      );
    }
    let top = buttonRect.bottom - panelHeight;
    top = Math.min(top, window.innerHeight - panelHeight - PANEL_MARGIN);
    top = Math.max(top, minTop);

    this.panel.style.left = `${Math.round(left)}px`;
    this.panel.style.top = `${Math.round(top)}px`;
  }

  // Shows the current settings
  update() {
    if (!this.panel) return;

    for (const [name, { input, valueElem, config }] of Object.entries(
      this.inputs,
    )) {
      const value = this.settings[name];
      if (input.type === 'checkbox') {
        input.checked = !!value;
        continue;
      }
      input.value = value;
      valueElem.textContent = formatValue(value, config.step);
    }
    for (const { button, value } of this.themeButtons) {
      const selected = this.settings.theme === value;
      button.classList.toggle('ytal-shorts-settings__segment--selected', selected);
      button.setAttribute('aria-checked', selected ? 'true' : 'false');
    }
    this.disabledNotice.hidden = !!this.settings.enabled;
  }

  change(name, value, refresh = false) {
    if (this.settings[name] === value && !refresh) return;

    this.ambientlight.updateSettings({ [name]: value });
    if (name === 'theme' || name === 'enableInShorts' || refresh) this.update();
    this.store(name, value);
  }

  // Like the watch page settings: The default value is stored as empty
  store(name, value) {
    clearTimeout(this.storeTimeouts[name]);
    this.storeTimeouts[name] = setTimeout(
      wrapErrorHandler(async () => {
        delete this.storeTimeouts[name];
        const defaultValue = getConfig(name)?.default;
        await this.storage.set(
          `setting-${name}`,
          value === defaultValue ? undefined : value,
        );
      }),
      STORE_DELAY,
    );
  }

  reset() {
    const changes = {};
    for (const name of [...SLIDERS, 'theme']) {
      const config = getConfig(name);
      if (!config) continue;
      changes[name] = config.default;
      this.store(name, config.default);
    }
    this.ambientlight.updateSettings(changes);
    this.update();
  }

  // Called when the settings were changed somewhere else (the watch page or options page)
  onSettingsChanged() {
    if (this.isOpen) this.update();
  }
}
