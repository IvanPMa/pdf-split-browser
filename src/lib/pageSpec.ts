export type ParseError =
  | { code: 'invalid-token'; token: string }
  | { code: 'min-page' }
  | { code: 'out-of-range'; page: number; total: number };

export type ParseResult =
  | { ok: true; pages: Set<number> }
  | { ok: false; error: ParseError };

/**
 * Interpreta una lista de páginas escrita por la persona usuaria.
 * Acepta "1, 3, 5", "5-8", "1 a 3", "1 to 3", "1;2;9" y combinaciones.
 * Devuelve un conjunto ordenado y sin duplicados.
 */
export function parsePageSpec(raw: string, totalPages: number): ParseResult {
  const text = raw.trim();
  if (!text) return { ok: true, pages: new Set() };

  // Normaliza "1 - 3", "1 a 3" y "1 to 3" antes de separar por comas/espacios.
  const normalized = text.replace(
    /(\d)\s*(?:-|–|—|al|a|to)\s*(\d)/gi,
    '$1-$2',
  );
  const tokens = normalized.split(/[,;\s]+/).filter(Boolean);
  const pages = new Set<number>();

  if (tokens.length === 0) return { ok: true, pages };

  for (const token of tokens) {
    const match = token.match(/^(\d+)(?:-(\d+))?$/);
    if (!match) {
      return { ok: false, error: { code: 'invalid-token', token } };
    }

    let start = Number(match[1]);
    let end = match[2] === undefined ? start : Number(match[2]);

    if (start > end) {
      const swap = start;
      start = end;
      end = swap;
    }

    if (start < 1) {
      return { ok: false, error: { code: 'min-page' } };
    }

    if (end > totalPages) {
      return {
        ok: false,
        error: { code: 'out-of-range', page: end, total: totalPages },
      };
    }

    for (let page = start; page <= end; page += 1) {
      pages.add(page);
    }
  }

  return { ok: true, pages };
}

/** Convierte {1,2,3,5,8,9} en "1-3, 5, 8-9". */
export function formatPageSpec(pages: Iterable<number>): string {
  const sorted = [...new Set(pages)].sort((a, b) => a - b);
  if (sorted.length === 0) return '';

  const parts: string[] = [];
  let start = sorted[0];
  let previous = sorted[0];

  for (let i = 1; i <= sorted.length; i += 1) {
    const current = sorted[i];
    if (current !== undefined && current === previous + 1) {
      previous = current;
      continue;
    }

    parts.push(start === previous ? `${start}` : `${start}-${previous}`);
    if (current !== undefined) {
      start = current;
      previous = current;
    }
  }

  return parts.join(', ');
}

export function setsEqual(a: ReadonlySet<number>, b: ReadonlySet<number>): boolean {
  if (a.size !== b.size) return false;
  for (const value of a) {
    if (!b.has(value)) return false;
  }
  return true;
}
