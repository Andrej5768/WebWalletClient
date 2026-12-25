import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

type Language = 'uk' | 'en';

const storageKey = 'ww-language';

function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'uk' || saved === 'en') return saved;
  } catch {
    // Storage can be unavailable (private mode); then the language of the browser decides.
  }
  // Ukrainian for Ukrainian browsers, English for the rest of the world
  const browser = typeof navigator === 'undefined' ? [] : (navigator.languages ?? [navigator.language]);
  return browser.some((language) => language?.toLowerCase().startsWith('uk')) ? 'uk' : 'en';
}

const bundles: Record<Language, () => Promise<{ default: Record<string, unknown> }>> = {
  uk: () => import('./bundle.uk'),
  en: () => import('./bundle.en'),
};

/** Fetches the strings of a language once; the other language is not downloaded until someone switches to it. */
async function loadLanguage(language: string): Promise<void> {
  if ((language !== 'uk' && language !== 'en') || i18n.hasResourceBundle(language, 'translation')) return;
  const bundle = await bundles[language]();
  i18n.addResourceBundle(language, 'translation', bundle.default, true, true);
}

void i18n.use(initReactI18next).init({
  resources: {},
  lng: initialLanguage(),
  fallbackLng: 'uk',
  interpolation: { escapeValue: false },
});

// Every switch of language waits for its strings, whoever asks for it (the header, the profile, a test)
const change = i18n.changeLanguage.bind(i18n);
i18n.changeLanguage = async (language, callback) => {
  if (language) await loadLanguage(language);
  return change(language, callback);
};

/** Resolves when the strings of the starting language are there; the app renders after it. */
export const ready: Promise<void> = loadLanguage(i18n.language);

i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language;
  try {
    localStorage.setItem(storageKey, language);
  } catch {
    // Not critical: the choice just will not survive a reload.
  }
});
document.documentElement.lang = i18n.language;

/** BCP 47 locale for number and date formatting of the current language. */
export function locale(language: string = i18n.language): string {
  return language === 'en' ? 'en-GB' : 'uk-UA';
}

export default i18n;
