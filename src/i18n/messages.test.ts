import { describe, expect, it } from 'vitest';
import { messages, pdfErrorKey, type MessageKey } from './messages';

function placeholdersOf(value: string): string[] {
  return [...value.matchAll(/\{(\w+)\}/g)]
    .map((match) => match[1])
    .sort();
}

describe('translations', () => {
  const keys = Object.keys(messages.es).sort() as MessageKey[];

  it('defines the same keys in both languages', () => {
    expect(Object.keys(messages.en).sort()).toEqual(keys);
  });

  it.each(keys)('provides a non-empty value for %s in both languages', (key) => {
    expect(messages.es[key].trim()).not.toBe('');
    expect(messages.en[key].trim()).not.toBe('');
  });

  it.each(keys)('keeps interpolation placeholders aligned for %s', (key) => {
    expect(placeholdersOf(messages.en[key])).toEqual(
      placeholdersOf(messages.es[key]),
    );
  });

  it('maps every PDF error code to a message key', () => {
    expect(pdfErrorKey('password')).toBe('error.pdf.password');
    expect(pdfErrorKey('invalid')).toBe('error.pdf.invalid');
    expect(pdfErrorKey('memory')).toBe('error.pdf.memory');
    expect(pdfErrorKey('generic')).toBe('error.pdf.generic');
  });
});
