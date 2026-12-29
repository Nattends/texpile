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

  // a letter that loses its script to the outside of the command loses its style with it
  it.each([
    '\\symbf{x_{i}^{\\mathsf{T}}}',
    '\\symbfit{x_{i}^{\\mathrm{T}}}',
    '\\symbf{x^{T\\mathrm{a}}}',
    '\\symbf{x_{i}^{\\symup{T}}}',
    '\\symbf{f_{i}^{\\prime}}',
    '\\symbf{x}^{\\symbf{2}+1}',
    '\\symbf{\\sum}_{\\symbf{i}+1}',
    '\\symbf{x}^2\\symbf{y}',
  ])('keeps the style of the scripts in %s', (latex) => {
    expect(reread(latex)).toBe(latex);
  });

  it('keeps a subscript under the command next to a prime', () => {
    expect(reread("\\symbf{f_{i}'}")).toBe('\\symbf{f_{i}^{\\prime}}');
  });

  it('keeps a bold script under the command', () => {
    expect(reread('\\symbf{x_{i}^{\\mathbf{T}}}')).toBe('\\symbf{x_{i}^{T}}');
  });

  // \bm needs a package the document may not load
  it.each([
    '\\symbf{a\\varnothing b}',
    '\\symbf{x\\leqslant y}',
    '\\symbfit{\\square}',
    '\\symup{\\square}',
    '\\symsf{\\square}',
    '\\symbb{\\square}',
  ])('keeps the AMS symbols in %s', (latex) => {
    expect(reread(latex)).toBe(latex);
  });

  it('writes the command set inside it', () => {
    expect(reread('\\symbf{\\mathbf{x}}')).toBe('\\mathbf{x}');
  });

  it.each([
    ['\\symbf{\\mathbb{R}^{n}}', '\\mathbf{\\mathbb{R}}^{\\symbf{n}}'],
    ['\\symbf{\\mathcal{A}_{i}}', '\\mathbf{\\mathcal{A}}_{\\symbf{i}}'],
    ['\\symbf{\\mathrm{e}_z}', '\\mathrm{e}_{\\symbf{z}}'],
    ['\\symbf{\\mathbf{A}^{\\mathsf{T}}}', '\\mathbf{A}^{\\mathsf{T}}'],
    [
      '\\symbf{\\mathbf{A}^{\\mathbf{T}}x}',
      '\\mathbf{A}^{\\mathbf{T}}\\symbf{x}',
    ],
    ['\\symup{\\mathbb{R}^{\\mathrm{T}}}', '\\mathbb{R}^{\\symup{T}}'],
    ['\\symbf{\\symup{d}^{2}x}', '\\symup{d}^{\\symbf{2}}\\symbf{x}'],
    ["\\symbf{\\mathbb{R}'}", '\\mathbf{\\mathbb{R}}^{\\prime}'],
  ])('keeps the scripts of %s on their base', (latex, written) => {
    const root = parseLatex(latex);
    expect(Atom.serialize(root, { defaultMode: 'math' })).toBe(written);
    expect(Atom.serialize(root, { defaultMode: 'math' })).toBe(written);
    expect(reread(written)).toBe(written);
  });

  it('follows a base edited after it was read', () => {
    const root = parseLatex('\\symbf{x^{2}}');
    const base = root.find((x) => x.value === 'x')!;
    delete base.style.verbatimAlphabet;
    expect(Atom.serialize(root, { defaultMode: 'math' })).toBe(
      '\\mathbf{x}^{\\symbf{2}}'
    );
    base.style.verbatimAlphabet = '\\symbf';
    expect(Atom.serialize(root, { defaultMode: 'math' })).toBe('\\symbf{x^2}');
  });

  it('keeps two primes under the command', () => {
    expect(reread('\\symbf{x^{\\prime\\prime}}')).toBe(
      '\\symbf{x^{\\prime\\prime}}'
    );
  });
});

// their own serializer writes the scripts, which go outside the command here
describe('scripts after a command around an operator', () => {
  it.each([
    '\\symsf{\\operatorname{E}}_{x}',
    '\\symbf{\\operatorname{f}}^{\\prime}',
    '\\symbf{\\operatorname*{f}}_{x}',
    '\\symbf{\\mathop{f}}_{x}',
    '\\symbf{\\xrightarrow{f}}_{x}',
    '\\mathsf{\\operatorname{E}}_{x}',
    '\\mathbb{\\operatorname{E}}_{x}',
    '\\mathsf{\\mathop{f}}_{x}',
    '\\mathbb{\\xrightarrow{f}}^2',
    // an infix command does not write its scripts, these are the denominator's
    '\\mathsf{a\\over b_2}_2',
  ])('are written once in %s', (latex) => {
    expect(reread(latex)).toBe(latex);
  });

  it.each([
    ["\\symbf{\\operatorname{f}'}", '\\symbf{\\operatorname{f}}^{\\prime}'],
    [
      '\\symbf{\\operatorname{f}^{\\symup{T}}}',
      '\\symbf{\\operatorname{f}}^{\\symup{T}}',
    ],
  ])('leave the command in %s', (latex, written) => {
    expect(reread(latex)).toBe(written);
    expect(reread(written)).toBe(written);
  });
});
