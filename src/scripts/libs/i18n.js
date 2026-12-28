// Aura Play shows its texts in Korean when the browser language is Korean,
// and in English otherwise.

export const APP_NAME = 'Aura Play';

const getLanguage = () => {
  try {
    const uiLanguage = globalThis.chrome?.i18n?.getUILanguage?.();
    if (uiLanguage) return uiLanguage;
  } catch {}
  return globalThis.navigator?.language || 'en';
};

export const isKorean = /^ko\b/i.test(getLanguage());

// t('English text', '한국어 문구')
export const t = (en, ko) => (isKorean && ko !== undefined ? ko : en);
