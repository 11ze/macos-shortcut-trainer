import { describe, expect, it } from 'vitest';
import { detectCheatAttempt } from './antiCheat';
import type { Challenge } from './types';

const baseWordMoveChallenge: Challenge = {
  id: 'c-opt-left',
  stageId: 1,
  shortcutId: 'opt-left',
  title: 'Move left by word',
  instruction: 'Jump to the start of macOS',
  keys: ['⌥', '←'],
  initialText: 'Hello world, welcome to macOS',
  initialCursor: 29,
  goal: { kind: 'cursor', targetIndex: 24 },
  hintPolicy: 'always',
  cheatRule: { disallowedSingleStep: 'arrow', maxConsecutive: 2 },
};

describe('detectCheatAttempt', () => {
  it('flags repeated unmodified arrow presses past threshold and resets on modifier jump', () => {
    const plainLeft = {
      key: 'ArrowLeft',
      metaKey: false,
      altKey: false,
      ctrlKey: false,
      shiftKey: false,
    };

    const first = detectCheatAttempt(baseWordMoveChallenge, plainLeft, 0);
    expect(first).toEqual({ status: 'ok', nextSingleSteps: 1 });

    const second = detectCheatAttempt(baseWordMoveChallenge, plainLeft, first.nextSingleSteps);
    expect(second).toEqual({ status: 'ok', nextSingleSteps: 2 });

    const third = detectCheatAttempt(baseWordMoveChallenge, plainLeft, second.nextSingleSteps);
    expect(third.status).toBe('cheat');
    expect(third.reason).toContain('⌥ + ←');

    const optionLeft = { ...plainLeft, altKey: true };
    expect(detectCheatAttempt(baseWordMoveChallenge, optionLeft, 2)).toEqual({
      status: 'ok',
      nextSingleSteps: 0,
    });
  });

  it('flags repeated Shift+Arrow when word/line selection is required', () => {
    const selectChallenge: Challenge = {
      ...baseWordMoveChallenge,
      shortcutId: 'opt-shift-left',
      keys: ['⌥', '⇧', '←'],
      cheatRule: { disallowedSingleStep: 'shift-arrow', maxConsecutive: 2 },
    };

    const shiftLeft = {
      key: 'ArrowLeft',
      metaKey: false,
      altKey: false,
      ctrlKey: false,
      shiftKey: true,
    };

    expect(detectCheatAttempt(selectChallenge, shiftLeft, 2).status).toBe('cheat');
    expect(
      detectCheatAttempt(selectChallenge, { ...shiftLeft, altKey: true }, 2),
    ).toEqual({ status: 'ok', nextSingleSteps: 0 });
  });

  it('flags repeated plain Backspace when Option+Delete is required', () => {
    const deleteChallenge: Challenge = {
      ...baseWordMoveChallenge,
      shortcutId: 'opt-delete',
      keys: ['⌥', '⌫'],
      cheatRule: { disallowedSingleStep: 'backspace', maxConsecutive: 1 },
    };

    const plainBackspace = {
      key: 'Backspace',
      metaKey: false,
      altKey: false,
      ctrlKey: false,
      shiftKey: false,
    };

    expect(detectCheatAttempt(deleteChallenge, plainBackspace, 0)).toEqual({
      status: 'ok',
      nextSingleSteps: 1,
    });
    expect(detectCheatAttempt(deleteChallenge, plainBackspace, 1).status).toBe('cheat');
    expect(
      detectCheatAttempt(deleteChallenge, { ...plainBackspace, altKey: true }, 1),
    ).toEqual({ status: 'ok', nextSingleSteps: 0 });
  });
});
