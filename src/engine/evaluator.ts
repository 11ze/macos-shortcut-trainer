import type { Challenge, EditorState, KeyPress } from './types';

const EMOJI_OR_SYMBOL_REGEX = /[\p{Extended_Pictographic}\u2600-\u27BF]/u;

export function isEmojiPickerShortcut(keyEvent: KeyPress): boolean {
  const isSpace = keyEvent.key === ' ' || keyEvent.key === 'Space';
  return isSpace && keyEvent.ctrlKey && keyEvent.metaKey && !keyEvent.altKey && !keyEvent.shiftKey;
}

export function evaluateChallengeState(
  challenge: Challenge,
  state: EditorState,
): { completed: boolean } {
  const { goal } = challenge;

  if (goal.kind === 'cursor') {
    const completed =
      state.text === challenge.initialText &&
      state.selectionStart === goal.targetIndex &&
      state.selectionEnd === goal.targetIndex;
    return { completed };
  }

  if (goal.kind === 'selection') {
    const completed =
      state.text === challenge.initialText &&
      state.selectionStart === goal.targetStart &&
      state.selectionEnd === goal.targetEnd;
    return { completed };
  }

  if (goal.kind === 'text') {
    const cursorMatches =
      goal.targetCursor === undefined ||
      (state.selectionStart === goal.targetCursor &&
        state.selectionEnd === goal.targetCursor);
    return { completed: state.text === goal.targetText && cursorMatches };
  }

  // goal.kind === 'emoji': passes once user inserts any emoji/symbol beyond initialText
  if (state.text === challenge.initialText) {
    return { completed: false };
  }
  return { completed: EMOJI_OR_SYMBOL_REGEX.test(state.text) };
}
