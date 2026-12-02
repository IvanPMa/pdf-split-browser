import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { LanguageContext, type Vars } from './context';
import { messages, type MessageKey } from './messages';
import type { Lang } from './types';

function readInitialLang(): Lang {
  try {
    const requested = new URLSearchParams(window.location.search).get('lang');
    return requested === 'en' ? 'en' : 'es';
  } catch {
    return 'es';
  }
}

/** Reemplaza {name} por el valor indicado, sin interpretar el resto. */
function interpolate(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readInitialLang);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);

    // El idioma viaja en la URL: sobrevive al recargar sin usar almacenamiento.
    try {
      const url = new URL(window.location.href);
      if (next === 'en') {
        url.searchParams.set('lang', 'en');
      } else {
        url.searchParams.delete('lang');
      }
      window.history.replaceState(window.history.state, '', url);
    } catch {
      // file:// y navegadores sin History API: el idioma sigue en memoria.
    }
  }, []);

  const t = useCallback(
    (key: MessageKey, vars?: Vars) => interpolate(messages[lang][key], vars),
    [lang],
  );

  const pages = useCallback(
    (count: number) =>
      lang === 'en'
        ? `${count} ${count === 1 ? 'page' : 'pages'}`
        : `${count} ${count === 1 ? 'página' : 'páginas'}`,
    [lang],
  );

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = messages[lang]['app.title'];
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', messages[lang]['app.description']);
  }, [lang]);

  const value = useMemo(
    () => ({ lang, setLang, t, pages }),
    [lang, setLang, t, pages],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
