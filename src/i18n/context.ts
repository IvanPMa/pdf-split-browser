import { createContext } from 'react';
import type { MessageKey } from './messages';
import type { Lang } from './types';

export type Vars = Record<string, string | number>;

export interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: MessageKey, vars?: Vars) => string;
  pages: (count: number) => string;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);
