import { describe, expect, it } from 'vitest';
import { evaluateChallengeState, isEmojiPickerShortcut } from './evaluator';
import type { Challenge } from './types';

describe('evaluateChallengeState', () => {
  it('completes a cursor goal only when cursor matches targetIndex with unchanged text and empty selection', () => {
    const challenge: Challenge = {
      id: 'c1',
      stageId: 1,
      shortcutId: 'opt-left',
      title: 'Jump left by word',
      instruction: 'Move cursor to the start of macOS',
      keys: ['⌥', '←'],
      initialText: 'Hello world, welcome to macOS',
      initialCursor: 29,
      goal: { kind: 'cursor', targetIndex: 24 },
      hintPolicy: 'always',
    };

    expect(
      evaluateChallengeState(challenge, {
        text: 'Hello world, welcome to macOS',
        selectionStart: 29,
        selectionEnd: 29,
      }).completed,
    ).toBe(false);

    expect(
      evaluateChallengeState(challenge, {
        text: 'Hello world, welcome to macOS',
        selectionStart: 24,
        selectionEnd: 29,
      }).completed,
    ).toBe(false);

    expect(
      evaluateChallengeState(challenge, {
        text: 'Hello world, welcome to macOS',
        selectionStart: 24,
        selectionEnd: 24,
      }).completed,
    ).toBe(true);

    expect(
      evaluateChallengeState(challenge, {
        text: 'Hello world, welcome to macO',
        selectionStart: 24,
        selectionEnd: 24,
      }).completed,
    ).toBe(false);
  });

  it('completes a selection goal when selectionStart and selectionEnd match target bounds', () => {
    const challenge: Challenge = {
      id: 'c2',
      stageId: 1,
      shortcutId: 'opt-shift-left',
      title: 'Select word left',
      instruction: 'Select the word macOS',
      keys: ['⌥', '⇧', '←'],
      initialText: 'Welcome to macOS',
      initialCursor: 16,
      goal: { kind: 'selection', targetStart: 11, targetEnd: 16 },
      hintPolicy: 'always',
    };

    expect(
      evaluateChallengeState(challenge, {
        text: 'Welcome to macOS',
        selectionStart: 11,
        selectionEnd: 15,
      }).completed,
    ).toBe(false);

    expect(
      evaluateChallengeState(challenge, {
        text: 'Welcome to macOS',
        selectionStart: 11,
        selectionEnd: 16,
      }).completed,
    ).toBe(true);
  });

  it('completes a text goal when text equals targetText', () => {
    const challenge: Challenge = {
      id: 'c3',
      stageId: 1,
      shortcutId: 'opt-delete',
      title: 'Delete previous word',
      instruction: 'Delete the last word',
      keys: ['⌥', '⌫'],
      initialText: 'Ship fast today',
      initialCursor: 15,
      goal: { kind: 'text', targetText: 'Ship fast ' },
      hintPolicy: 'always',
    };

    expect(
      evaluateChallengeState(challenge, {
        text: 'Ship fast toda',
        selectionStart: 14,
        selectionEnd: 14,
      }).completed,
    ).toBe(false);

    expect(
      evaluateChallengeState(challenge, {
        text: 'Ship fast ',
        selectionStart: 10,
        selectionEnd: 10,
      }).completed,
    ).toBe(true);
  });

  it('completes an emoji goal when an emoji or special symbol is inserted', () => {
    const challenge: Challenge = {
      id: 'c4',
      stageId: 1,
      shortcutId: 'ctrl-cmd-space',
      title: 'Insert emoji',
      instruction: 'Open the emoji picker and insert any emoji',
      keys: ['⌃', '⌘', 'Space'],
      initialText: 'Great work ',
      initialCursor: 11,
      goal: { kind: 'emoji' },
      hintPolicy: 'always',
    };

    expect(
      evaluateChallengeState(challenge, {
        text: 'Great work a',
        selectionStart: 12,
        selectionEnd: 12,
      }).completed,
    ).toBe(false);

    expect(
      evaluateChallengeState(challenge, {
        text: 'Great work 🚀',
        selectionStart: 13,
        selectionEnd: 13,
      }).completed,
    ).toBe(true);
  });
});

describe('isEmojiPickerShortcut', () => {
  it('matches Control + Command + Space only', () => {
    expect(
      isEmojiPickerShortcut({
        key: ' ',
        metaKey: true,
        ctrlKey: true,
        altKey: false,
        shiftKey: false,
      }),
    ).toBe(true);

    expect(
      isEmojiPickerShortcut({
        key: 'Space',
        metaKey: true,
        ctrlKey: true,
        altKey: false,
        shiftKey: false,
      }),
    ).toBe(true);

    expect(
      isEmojiPickerShortcut({
        key: ' ',
        metaKey: false,
        ctrlKey: true,
        altKey: false,
        shiftKey: false,
      }),
    ).toBe(false);
  });
});
