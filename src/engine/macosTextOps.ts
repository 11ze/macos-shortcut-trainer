import type { EditorState, KeyPress } from './types';

function getLineStart(text: string, index: number): number {
  const prevNewline = text.lastIndexOf('\n', Math.max(0, index - 1));
  return prevNewline === -1 ? 0 : prevNewline + 1;
}

function getLineEnd(text: string, index: number): number {
  const nextNewline = text.indexOf('\n', index);
  return nextNewline === -1 ? text.length : nextNewline;
}

function getForwardWordEnd(text: string, index: number): number {
  let pos = index;
  while (pos < text.length && /\s/.test(text[pos])) {
    pos += 1;
  }
  while (pos < text.length && !/\s/.test(text[pos])) {
    pos += 1;
  }
  return pos;
}

function moveVertical(text: string, index: number, delta: -1 | 1): number {
  const lineStart = getLineStart(text, index);
  const col = index - lineStart;

  if (delta === -1) {
    if (lineStart === 0) return 0;
    const prevLineEnd = lineStart - 1;
    const prevLineStart = getLineStart(text, prevLineEnd);
    return Math.min(prevLineStart + col, prevLineEnd);
  }

  const lineEnd = getLineEnd(text, index);
  if (lineEnd === text.length) return text.length;
  const nextLineStart = lineEnd + 1;
  const nextLineEnd = getLineEnd(text, nextLineStart);
  return Math.min(nextLineStart + col, nextLineEnd);
}

export function applyMacosEditingKey(
  state: EditorState,
  keyEvent: KeyPress,
): EditorState | null {
  const { text, selectionStart, selectionEnd } = state;
  const lowerKey = keyEvent.key.toLowerCase();

  // Command + Delete (delete to start of current line)
  if (
    keyEvent.metaKey &&
    !keyEvent.altKey &&
    !keyEvent.ctrlKey &&
    !keyEvent.shiftKey &&
    keyEvent.key === 'Backspace'
  ) {
    if (selectionStart !== selectionEnd) {
      return {
        text: text.slice(0, selectionStart) + text.slice(selectionEnd),
        selectionStart,
        selectionEnd: selectionStart,
      };
    }
    const lineStart = getLineStart(text, selectionStart);
    return {
      text: text.slice(0, lineStart) + text.slice(selectionStart),
      selectionStart: lineStart,
      selectionEnd: lineStart,
    };
  }

  // Option + Fn + Delete (forward-delete right word)
  if (
    keyEvent.altKey &&
    !keyEvent.metaKey &&
    !keyEvent.ctrlKey &&
    !keyEvent.shiftKey &&
    keyEvent.key === 'Delete'
  ) {
    if (selectionStart !== selectionEnd) {
      return {
        text: text.slice(0, selectionStart) + text.slice(selectionEnd),
        selectionStart,
        selectionEnd: selectionStart,
      };
    }
    const wordEnd = getForwardWordEnd(text, selectionStart);
    return {
      text: text.slice(0, selectionStart) + text.slice(wordEnd),
      selectionStart,
      selectionEnd: selectionStart,
    };
  }

  // Emacs-style Control bindings (Cocoa NSResponder)
  if (!keyEvent.ctrlKey || keyEvent.metaKey || keyEvent.altKey || keyEvent.shiftKey) {
    return null;
  }

  if (lowerKey === 'a') {
    const pos = getLineStart(text, selectionStart);
    return { text, selectionStart: pos, selectionEnd: pos };
  }

  if (lowerKey === 'e') {
    const pos = getLineEnd(text, selectionEnd);
    return { text, selectionStart: pos, selectionEnd: pos };
  }

  if (lowerKey === 'b') {
    const pos =
      selectionStart !== selectionEnd ? selectionStart : Math.max(0, selectionStart - 1);
    return { text, selectionStart: pos, selectionEnd: pos };
  }

  if (lowerKey === 'f') {
    const pos =
      selectionStart !== selectionEnd ? selectionEnd : Math.min(text.length, selectionEnd + 1);
    return { text, selectionStart: pos, selectionEnd: pos };
  }

  if (lowerKey === 'p') {
    const pos = moveVertical(text, selectionStart, -1);
    return { text, selectionStart: pos, selectionEnd: pos };
  }

  if (lowerKey === 'n') {
    const pos = moveVertical(text, selectionEnd, 1);
    return { text, selectionStart: pos, selectionEnd: pos };
  }

  if (lowerKey === 'd') {
    if (selectionStart !== selectionEnd) {
      return {
        text: text.slice(0, selectionStart) + text.slice(selectionEnd),
        selectionStart,
        selectionEnd: selectionStart,
      };
    }
    if (selectionStart >= text.length) return state;
    return {
      text: text.slice(0, selectionStart) + text.slice(selectionStart + 1),
      selectionStart,
      selectionEnd: selectionStart,
    };
  }

  if (lowerKey === 'k') {
    if (selectionStart !== selectionEnd) {
      return {
        text: text.slice(0, selectionStart) + text.slice(selectionEnd),
        selectionStart,
        selectionEnd: selectionStart,
      };
    }
    const lineEnd = getLineEnd(text, selectionStart);
    const deleteTo =
      lineEnd === selectionStart && text[lineEnd] === '\n' ? lineEnd + 1 : lineEnd;
    return {
      text: text.slice(0, selectionStart) + text.slice(deleteTo),
      selectionStart,
      selectionEnd: selectionStart,
    };
  }

  return null;
}
