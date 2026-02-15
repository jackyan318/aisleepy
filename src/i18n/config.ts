export const locales = ['en', 'zh'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

export const localeNames: Record<Locale, string> = {
  en: 'English',
  zh: '中文',
};

export const localeLabels: Record<Locale, { nativeName: string; englishName: string }> = {
  en: {
    nativeName: 'English',
    englishName: 'English',
  },
  zh: {
    nativeName: '中文',
    englishName: 'Chinese',
  },
};
