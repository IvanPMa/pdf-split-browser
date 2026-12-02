import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { messages } from './messages';
import { LanguageProvider } from './LanguageProvider';
import { useLanguage } from './useLanguage';

function Probe() {
  const { lang, setLang, t, pages } = useLanguage();

  return (
    <div>
      <span data-testid="lang">{lang}</span>
      <span data-testid="privacy">{t('app.privacyPill')}</span>
      <span data-testid="pages">
        {pages(1)}|{pages(0)}|{pages(3)}
      </span>
      <span data-testid="error">
        {t('error.parse.outOfRange.other', { page: 12, total: 10 })}
      </span>
      <button type="button" onClick={() => setLang('es')}>
        es
      </button>
      <button type="button" onClick={() => setLang('en')}>
        en
      </button>
    </div>
  );
}

function renderWithProvider() {
  return render(
    <LanguageProvider>
      <Probe />
    </LanguageProvider>,
  );
}

beforeEach(() => {
  window.history.replaceState({}, '', '/');
  document.documentElement.lang = 'es';
  document.title = '';
});

afterEach(cleanup);

describe('LanguageProvider', () => {
  it('starts in Spanish and translates the document metadata', () => {
    renderWithProvider();

    expect(screen.getByTestId('lang')).toHaveTextContent('es');
    expect(screen.getByTestId('privacy')).toHaveTextContent(
      '100 % local · nada sale de tu navegador',
    );
    expect(screen.getByTestId('pages')).toHaveTextContent(
      '1 página|0 páginas|3 páginas',
    );
    expect(screen.getByTestId('error')).toHaveTextContent(
      'La página 12 no existe: este PDF tiene 10 páginas.',
    );
    expect(document.documentElement.lang).toBe('es');
    expect(document.title).toBe(messages.es['app.title']);
  });

  it('switches every translation and pluralisation to English', () => {
    renderWithProvider();

    fireEvent.click(screen.getByRole('button', { name: 'en' }));

    expect(screen.getByTestId('lang')).toHaveTextContent('en');
    expect(screen.getByTestId('privacy')).toHaveTextContent(
      '100% local · nothing leaves your browser',
    );
    expect(screen.getByTestId('pages')).toHaveTextContent(
      '1 page|0 pages|3 pages',
    );
    expect(screen.getByTestId('error')).toHaveTextContent(
      "Page 12 doesn't exist: this PDF has 10 pages.",
    );
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe(messages.en['app.title']);
  });

  it('keeps the language in the URL without using storage', () => {
    renderWithProvider();

    fireEvent.click(screen.getByRole('button', { name: 'en' }));
    expect(window.location.search).toBe('?lang=en');

    fireEvent.click(screen.getByRole('button', { name: 'es' }));
    expect(window.location.search).toBe('');
  });

  it('reads the initial language from the URL', () => {
    window.history.replaceState({}, '', '/?lang=en');

    renderWithProvider();

    expect(screen.getByTestId('lang')).toHaveTextContent('en');
    expect(document.title).toBe(messages.en['app.title']);
  });
});
