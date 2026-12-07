import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import english from './en.json';

type Language = 'tr' | 'en';
const storageKey = 'canakkale-rota:language';
const translations: Readonly<Record<string, string>> = english;

function translator(language: Language) {
  function translate<T>(value: T): T;
  function translate(value: unknown) {
    if (language === 'en' && typeof value === 'string') {
      if (Object.hasOwn(translations, value)) return translations[value];
      if (/^(?:\d+ sa(?: \d+ dk)?|\d+ dk)$/.test(value)) {
        return value.replace(' sa', ' hr').replace(' dk', ' min');
      }
    }
    return value;
  }
  return Object.assign(translate, {
    format: (text: string, ...values: unknown[]) =>
      translate(text).replace(/\{(\d+)\}/g, (placeholder, index: string) => {
        const value = values[Number(index)];
        return value === undefined ? placeholder : String(value);
      }),
  });
}

const text = { tr: translator('tr'), en: translator('en') };
const LanguageContext = createContext({
  language: 'tr' as Language,
  setLanguage: (_language: Language) => {},
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem(storageKey) === 'en' ? 'en' : 'tr';
    } catch {
      return 'tr';
    }
  });

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = language === 'en'
      ? 'Çanakkale Rota — Day Trip Planner'
      : 'Çanakkale Rota — Günlük şehir rotası planlayıcı';
    try {
      localStorage.setItem(storageKey, language);
    } catch {
      // Keep the selection available for this visit.
    }
  }, [language]);

  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function useTranslation() {
  return text[useLanguage().language];
}
