import { describe, expect, it } from 'vitest';
import {
  formatPageSpec,
  parsePageSpec,
  setsEqual,
  type ParseError,
} from './pageSpec';

function pagesOf(raw: string, total = 10): number[] {
  const result = parsePageSpec(raw, total);
  if (!result.ok) {
    throw new Error(`Unexpected parse error: ${result.error.code}`);
  }
  return [...result.pages].sort((a, b) => a - b);
}

function errorOf(raw: string, total = 10): ParseError {
  const result = parsePageSpec(raw, total);
  if (result.ok) {
    throw new Error('Expected a parse error');
  }
  return result.error;
}

describe('parsePageSpec', () => {
  it('starts with an empty selection for blank input', () => {
    expect(parsePageSpec('', 10)).toEqual({ ok: true, pages: new Set() });
    expect(parsePageSpec('   ', 10)).toEqual({ ok: true, pages: new Set() });
  });

  it('accepts single pages, lists, and separators', () => {
    expect(pagesOf('1, 3, 5')).toEqual([1, 3, 5]);
    expect(pagesOf('1;2;9')).toEqual([1, 2, 9]);
    expect(pagesOf('1 2 4')).toEqual([1, 2, 4]);
  });

  it('accepts hyphen ranges and trims spaces around them', () => {
    expect(pagesOf('5-8')).toEqual([5, 6, 7, 8]);
    expect(pagesOf('  1 - 3 , 5 ')).toEqual([1, 2, 3, 5]);
  });

  it('accepts localised range words', () => {
    expect(pagesOf('1 a 3')).toEqual([1, 2, 3]);
    expect(pagesOf('1 al 3')).toEqual([1, 2, 3]);
    expect(pagesOf('1 to 3')).toEqual([1, 2, 3]);
  });

  it('normalises descending ranges', () => {
    expect(pagesOf('8-6')).toEqual([6, 7, 8]);
    expect(pagesOf('8 a 6')).toEqual([6, 7, 8]);
  });

  it('removes duplicates', () => {
    expect(pagesOf('1, 1, 2, 3-4, 4')).toEqual([1, 2, 3, 4]);
  });

  it('accepts the whole document', () => {
    expect(pagesOf('1-10')).toHaveLength(10);
  });

  it('rejects tokens that are not numbers or ranges', () => {
    expect(errorOf('abc')).toEqual({ code: 'invalid-token', token: 'abc' });
    expect(errorOf('3-')).toEqual({ code: 'invalid-token', token: '3-' });
    expect(errorOf('1..3')).toEqual({ code: 'invalid-token', token: '1..3' });
  });

  it('rejects pages below 1', () => {
    expect(errorOf('0')).toEqual({ code: 'min-page' });
    expect(errorOf('0-3')).toEqual({ code: 'min-page' });
  });

  it('rejects pages above the document total', () => {
    expect(errorOf('99')).toEqual({
      code: 'out-of-range',
      page: 99,
      total: 10,
    });
    expect(errorOf('8-12', 10)).toEqual({
      code: 'out-of-range',
      page: 12,
      total: 10,
    });
  });
});

describe('formatPageSpec', () => {
  it('returns an empty string for no pages', () => {
    expect(formatPageSpec([])).toBe('');
  });

  it('compacts consecutive pages into ranges', () => {
    expect(formatPageSpec([1, 2, 3, 5, 8, 9])).toBe('1-3, 5, 8-9');
    expect(formatPageSpec([3])).toBe('3');
  });

  it('sorts and removes duplicates', () => {
    expect(formatPageSpec([3, 1, 1, 2])).toBe('1-3');
    expect(formatPageSpec(new Set([7, 4, 5, 6]))).toBe('4-7');
  });
});

describe('setsEqual', () => {
  it('compares members regardless of insertion order', () => {
    expect(setsEqual(new Set([1, 2, 3]), new Set([3, 1, 2]))).toBe(true);
  });

  it('detects different sizes and different members', () => {
    expect(setsEqual(new Set([1, 2]), new Set([1, 2, 3]))).toBe(false);
    expect(setsEqual(new Set([1, 2]), new Set([1, 3]))).toBe(false);
  });
});
