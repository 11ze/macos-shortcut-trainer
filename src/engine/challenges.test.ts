import { describe, expect, it } from 'vitest';
import {
  ALL_SHORTCUT_CATALOG,
  CORE_SHORTCUT_CATALOG,
  STAGES,
  STAGE_ONE_CHALLENGES,
  generateDrillChallenge,
} from './challenges';
import { evaluateChallengeState } from './evaluator';
import type { ShortcutId } from './types';

describe('4-stage curriculum (STAGES)', () => {
  it('defines all 4 progressive stages with valid, unsolved, non-wrapping challenges and direct hints', () => {
    expect(STAGES.map((s) => s.id)).toEqual([1, 2, 3, 4]);
    expect(STAGE_ONE_CHALLENGES.length).toBeGreaterThanOrEqual(8);

    for (const stage of STAGES) {
      expect(stage.challenges.length).toBeGreaterThanOrEqual(6);

      for (const challenge of stage.challenges) {
        expect(challenge.stageId).toBe(stage.id);
        expect(challenge.initialCursor).toBeGreaterThanOrEqual(0);
        expect(challenge.initialCursor).toBeLessThanOrEqual(challenge.initialText.length);
        expect(challenge.hintPolicy).toBe('always');

        for (const line of challenge.initialText.split('\n')) {
          expect(line.length).toBeLessThanOrEqual(36);
        }

        if (challenge.goal.kind === 'cursor') {
          expect(challenge.initialCursor).not.toBe(challenge.goal.targetIndex);
        }

        const startSelEnd = challenge.initialSelectionEnd ?? challenge.initialCursor;
        const initialResult = evaluateChallengeState(challenge, {
          text: challenge.initialText,
          selectionStart: challenge.initialCursor,
          selectionEnd: startSelEnd,
        });
        expect(initialResult.completed).toBe(false);

        if (challenge.shortcutId === 'cmd-z') {
          expect(challenge.preUndoText).toBeDefined();
          if (challenge.goal.kind === 'text') {
            expect(challenge.preUndoText).toBe(challenge.goal.targetText);
          }
        }

        if (challenge.shortcutId === 'cmd-shift-z') {
          expect(challenge.preRedoText).toBeDefined();
          if (challenge.goal.kind === 'text') {
            expect(challenge.preRedoText).toBe(challenge.goal.targetText);
          }
        }
      }
    }
  });
});

describe('generateDrillChallenge', () => {
  it('generates a valid unsolved non-wrapping challenge for every shortcut across all stages', () => {
    expect(ALL_SHORTCUT_CATALOG.length).toBeGreaterThanOrEqual(30);
    expect(CORE_SHORTCUT_CATALOG.length).toBe(13);

    const allIds: ShortcutId[] = ALL_SHORTCUT_CATALOG.map((item) => item.id);

    for (const id of allIds) {
      const challenge = generateDrillChallenge([id], () => 0.25);
      expect(challenge.shortcutId).toBe(id);
      expect(challenge.initialCursor).toBeGreaterThanOrEqual(0);
      expect(challenge.initialCursor).toBeLessThanOrEqual(challenge.initialText.length);

      for (const line of challenge.initialText.split('\n')) {
        expect(line.length).toBeLessThanOrEqual(36);
      }

      if (challenge.goal.kind === 'cursor') {
        expect(challenge.initialCursor).not.toBe(challenge.goal.targetIndex);
      }

      const startSelEnd = challenge.initialSelectionEnd ?? challenge.initialCursor;
      const initialEval = evaluateChallengeState(challenge, {
        text: challenge.initialText,
        selectionStart: challenge.initialCursor,
        selectionEnd: startSelEnd,
      });
      expect(initialEval.completed).toBe(false);
    }
  });

  it('uses macOS end-of-word targets for Option+Right and start-of-word targets for Option+Left', () => {
    const rightDrill = generateDrillChallenge(['opt-right'], () => 0);
    expect(rightDrill.goal.kind).toBe('cursor');
    if (rightDrill.goal.kind === 'cursor') {
      const jumpedSlice = rightDrill.initialText.slice(
        rightDrill.initialCursor,
        rightDrill.goal.targetIndex,
      );
      expect(jumpedSlice).toMatch(/^\S+$/);
      expect(rightDrill.initialText[rightDrill.goal.targetIndex]).toBe(' ');
    }

    const leftDrill = generateDrillChallenge(['opt-left'], () => 0);
    expect(leftDrill.goal.kind).toBe('cursor');
    if (leftDrill.goal.kind === 'cursor') {
      const jumpedSlice = leftDrill.initialText.slice(
        leftDrill.goal.targetIndex,
        leftDrill.initialCursor,
      );
      expect(jumpedSlice).toMatch(/^\S+$/);
      expect(leftDrill.initialText[leftDrill.goal.targetIndex - 1]).toBe(' ');
    }
  });
});
