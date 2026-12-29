import { describe, expect, it } from 'vitest';
import '../src/public/mathlive-ssr';
import { Atom } from '../src/core/atom-class';
import { parseLatex } from '../src/core/parser';

const reread = (latex: string) =>
  Atom.serialize(parseLatex(latex), { defaultMode: 'math' });

describe('a bold run written back', () => {
  // each spelling is its own font, and \bm needs a package \boldsymbol does not
  it('keeps the command it was set with', () => {
    expect(reread('\\boldsymbol{\\alpha}+\\boldsymbol{x}')).toBe(
      '\\boldsymbol{\\alpha}+\\boldsymbol{x}'
    );
    expect(reread('\\bm{W}')).toBe('\\bm{W}');
    expect(reread('\\mathbf{\\Sigma}')).toBe('\\mathbf{\\Sigma}');
  });
});

describe('a unicode-math alphabet written back', () => {
  it.each([
    'symup',
    'symit',
    'symbf',
    'symbfup',
    'symbfit',
    'symsf',
    'symtt',
    'symbb',
    'symcal',
    'symscr',
    'symfrak',
  ])('keeps \\%s', (command) => {
    const latex = `a+\\${command}{x}+b`;
    expect(reread(latex)).toBe(latex);
  });

  it.each([
    '\\symbfit{\\alpha}',
    '\\symbf{x+y}',
    '\\symbf{xy}^2',
    '\\symbf{x^2}',
    '\\symbfit{x}_{i}',
    '\\symbf{\\hat{x}}',
    '\\symbf{\\frac{a}{b}}',
    '\\symbf{\\sqrt{x}}',
    '\\symbfit{\\nabla}',
    '\\symbf{x}\\mathbf{y}\\symbfit{z}',
  ])('keeps %s', (latex) => {
    expect(reread(latex)).toBe(latex);
  });

  it('writes the command set inside it', () => {
    expect(reread('\\symbf{\\mathbf{x}}')).toBe('\\mathbf{x}');
  });
});
