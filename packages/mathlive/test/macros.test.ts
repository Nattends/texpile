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

  // MathLive also has a macro by the name of these commands, which spaces them less well
  it.each([
    'coloneqq',
    'coloneq',
    'colonequals',
    'limsup',
    'liminf',
    'mod',
    'mathstrut',
  ])('leave the command \\%s as it is', (command) => {
    const latex = `a\\${command} b`;
    expect(convertLatexToMarkup(latex, { macros: {} })).not.toBe(
      convertLatexToMarkup(latex)
    );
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

  // MathLive expands a macro that reaches itself without end
  it.each([
    ['\\emptyset', { emptyset: '\\empty' }],
    ['\\coloneq', { coloneq: '\\colonequals' }],
    ['\\dblcolon', { dblcolon: '\\coloncolon' }],
    [
      '\\colonequals',
      { colonequals: '\\colonequals', coloneq: '\\colonequals' },
    ],
  ])('give way to MathLive when %s reaches itself', (latex, looping) => {
    expect(validateLatex(latex, { macros: looping })).toEqual([]);
    expect(convertLatexToMarkup(latex, { macros: looping })).not.toContain(
      'ML__error'
    );
  });

  it.each([
    [{ myempty: '\\empty', emptyset: '\\myempty' }],
    [{ emptyset: '\\myempty', myempty: '\\empty' }],
  ])('give way in any order of definition: %o', (looping) => {
    expect(validateLatex('\\myempty\\emptyset', { macros: looping })).toEqual(
      []
    );
  });

  it.each([[{ foo: '\\foo' }], [{ foo: '\\qux', qux: '\\baz', baz: '\\foo' }]])(
    'are left out when only they make the loop: %o',
    (looping) => {
      expect(validateLatex('\\foo', { macros: looping })).not.toEqual([]);
      expect(convertLatexToMarkup('\\foo', { macros: looping })).toContain(
        'ML__error'
      );
    }
  );
});
