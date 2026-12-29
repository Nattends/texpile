import { describe, expect, it } from 'vitest';
import {
  convertLatexToMarkup,
  validateLatex,
} from '../src/public/mathlive-ssr';

const macros = {
  vect: { def: '\\symbfit{#1}', args: 1 },
  iff: { def: '\\Rightarrow', args: 0 },
};

describe("a document's macros", () => {
  it("are added to MathLive's own", () => {
    expect(validateLatex('a\\bmod b\\pmod{n}', { macros: {} })).toEqual([]);
    expect(
      convertLatexToMarkup('a\\bmod b\\coloneqq c', { macros: {} })
    ).not.toContain('ML__error');
  });

  it('come before the one MathLive has by the same name', () => {
    expect(convertLatexToMarkup('a\\iff b', { macros })).toContain('⇒');
    expect(convertLatexToMarkup('a\\iff b', { macros: {} })).toContain('⟺');
  });

  it('can use the alphabets of unicode-math', () => {
    expect(validateLatex('\\vect{x}', { macros })).toEqual([]);
    expect(convertLatexToMarkup('\\vect{x}', { macros })).toContain(
      'ML__mathbfit'
    );
  });
});
