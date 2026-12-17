import { describe, expect, it } from 'vitest';
import { applyMacosEditingKey } from './macosTextOps';

const ctrl = (key: string) => ({
  key,
  metaKey: false,
  altKey: false,
  ctrlKey: true,
  shiftKey: false,
});

describe('applyMacosEditingKey', () => {
  it('moves to current line start/end on Control+A and Control+E across multiline text', () => {
    const text = 'First line\nSecond line\nThird line';
    const midSecondLine = 15; // "Second" -> "Seco|nd"

    expect(
      applyMacosEditingKey({ text, selectionStart: midSecondLine, selectionEnd: midSecondLine }, ctrl('a')),
    ).toEqual({ text, selectionStart: 11, selectionEnd: 11 });

    expect(
      applyMacosEditingKey({ text, selectionStart: midSecondLine, selectionEnd: midSecondLine }, ctrl('e')),
    ).toEqual({ text, selectionStart: 22, selectionEnd: 22 });
  });

  it('moves up/down one line preserving column on Control+P and Control+N', () => {
    const text = 'Alpha beta\nShort\nGamma delta';
    // Line 1 col 7 ("Alpha b|eta"), Line 2 len 5 ("Short"), Line 3 col 7
    expect(
      applyMacosEditingKey({ text, selectionStart: 7, selectionEnd: 7 }, ctrl('n')),
    ).toEqual({ text, selectionStart: 16, selectionEnd: 16 }); // clamped to end of "Short"

    expect(
      applyMacosEditingKey({ text, selectionStart: 14, selectionEnd: 14 }, ctrl('p')),
    ).toEqual({ text, selectionStart: 3, selectionEnd: 3 });

    expect(
      applyMacosEditingKey({ text, selectionStart: 14, selectionEnd: 14 }, ctrl('n')),
    ).toEqual({ text, selectionStart: 20, selectionEnd: 20 });
  });

  it('moves left/right one char on Control+B and Control+F', () => {
    const text = 'Hello';
    expect(
      applyMacosEditingKey({ text, selectionStart: 2, selectionEnd: 2 }, ctrl('b')),
    ).toEqual({ text, selectionStart: 1, selectionEnd: 1 });
    expect(
      applyMacosEditingKey({ text, selectionStart: 2, selectionEnd: 2 }, ctrl('f')),
    ).toEqual({ text, selectionStart: 3, selectionEnd: 3 });
  });

  it('deletes right char on Control+D and deletes to line end on Control+K', () => {
    const text = 'Hello world\nNext line';
    expect(
      applyMacosEditingKey({ text, selectionStart: 5, selectionEnd: 5 }, ctrl('d')),
    ).toEqual({ text: 'Helloworld\nNext line', selectionStart: 5, selectionEnd: 5 });

    expect(
      applyMacosEditingKey({ text, selectionStart: 5, selectionEnd: 5 }, ctrl('k')),
    ).toEqual({ text: 'Hello\nNext line', selectionStart: 5, selectionEnd: 5 });
  });

  it('deletes to line start on Command+Delete and deletes right word on Option+Fn+Delete', () => {
    const text = 'First line\nHello world today';
    expect(
      applyMacosEditingKey(
        { text, selectionStart: 17, selectionEnd: 17 },
        { key: 'Backspace', metaKey: true, altKey: false, ctrlKey: false, shiftKey: false },
      ),
    ).toEqual({ text: 'First line\nworld today', selectionStart: 11, selectionEnd: 11 });

    expect(
      applyMacosEditingKey(
        { text: 'Hello world today', selectionStart: 6, selectionEnd: 6 },
        { key: 'Delete', metaKey: false, altKey: true, ctrlKey: false, shiftKey: false },
      ),
    ).toEqual({ text: 'Hello  today', selectionStart: 6, selectionEnd: 6 });

    expect(
      applyMacosEditingKey(
        { text: 'Hello world today', selectionStart: 5, selectionEnd: 5 },
        { key: 'Delete', metaKey: false, altKey: true, ctrlKey: false, shiftKey: false },
      ),
    ).toEqual({ text: 'Hello today', selectionStart: 5, selectionEnd: 5 });
  });

  it('returns null for keys handled natively by textarea', () => {
    expect(
      applyMacosEditingKey(
        { text: 'Hello', selectionStart: 0, selectionEnd: 0 },
        { key: 'ArrowRight', metaKey: false, altKey: true, ctrlKey: false, shiftKey: false },
      ),
    ).toBeNull();
  });
});
