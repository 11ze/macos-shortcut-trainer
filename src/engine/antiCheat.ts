import type { Challenge, KeyPress } from './types';

export interface CheatCheckResult {
  status: 'ok' | 'cheat';
  nextSingleSteps: number;
  reason?: string;
}

const HORIZONTAL_ARROWS = new Set(['ArrowLeft', 'ArrowRight']);
const MODIFIER_KEYS = new Set(['Meta', 'Alt', 'Control', 'Shift']);

function isSingleStepViolation(
  ruleKind: NonNullable<Challenge['cheatRule']>['disallowedSingleStep'],
  keyEvent: KeyPress,
): boolean {
  const hasJumpModifier = keyEvent.altKey || keyEvent.metaKey || keyEvent.ctrlKey;

  if (ruleKind === 'arrow') {
    return HORIZONTAL_ARROWS.has(keyEvent.key) && !hasJumpModifier && !keyEvent.shiftKey;
  }
  if (ruleKind === 'shift-arrow') {
    return HORIZONTAL_ARROWS.has(keyEvent.key) && keyEvent.shiftKey && !hasJumpModifier;
  }
  return keyEvent.key === 'Backspace' && !hasJumpModifier;
}

export function detectCheatAttempt(
  challenge: Challenge,
  keyEvent: KeyPress,
  recentSingleSteps: number,
): CheatCheckResult {
  if (!challenge.cheatRule || MODIFIER_KEYS.has(keyEvent.key)) {
    return { status: 'ok', nextSingleSteps: recentSingleSteps };
  }

  if (!isSingleStepViolation(challenge.cheatRule.disallowedSingleStep, keyEvent)) {
    return { status: 'ok', nextSingleSteps: 0 };
  }

  const nextSingleSteps = recentSingleSteps + 1;
  if (nextSingleSteps > challenge.cheatRule.maxConsecutive) {
    const shortcutLabel = challenge.keys.join(' + ');
    return {
      status: 'cheat',
      nextSingleSteps: 0,
      reason: `Avoid single-step tapping — use ${shortcutLabel} instead.`,
    };
  }

  return { status: 'ok', nextSingleSteps };
}
