'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import translations from '@/lib/translations';

const defaultT = (key) => key;
const LangContext = createContext({ lang: 'fr', changeLang: () => {}, t: defaultT, isRTL: false });

function LangAttributes({ lang, isRTL }) {
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
  }, [lang, isRTL]);
  return null;
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState('fr');

  useEffect(() => {
    const saved = localStorage.getItem('lang') || 'fr';
    setLang(saved);
  }, []);

  const changeLang = (l) => {
    setLang(l);
    localStorage.setItem('lang', l);
  };

  const t = (key) => {
    const keys = key.split('.');
    let val = translations[lang];
    for (const k of keys) val = val?.[k];
    if (!val) {
      val = translations['fr'];
      for (const k of keys) val = val?.[k];
    }
    return val || key;
  };

  const isRTL = lang === 'ar';

  return (
    <LangContext.Provider value={{ lang, changeLang, t, isRTL }}>
      <LangAttributes lang={lang} isRTL={isRTL} />
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
