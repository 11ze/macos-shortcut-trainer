import type { Challenge, HintPolicy, ShortcutCategory, ShortcutId, StageId } from './types';

export interface ShortcutMeta {
  id: ShortcutId;
  stageId: StageId;
  category: ShortcutCategory;
  label: string;
  keys: string[];
  description: string;
}

export type CoreGroupId =
  | 'word-move'
  | 'line-move'
  | 'doc-move'
  | 'word-select'
  | 'line-select'
  | 'word-delete'
  | 'undo'
  | 'emoji';

export interface CoreChecklistItem {
  groupId: CoreGroupId;
  keysLabel: string;
  description: string;
  shortcutIds: ShortcutId[];
}

export interface StageDefinition {
  id: StageId;
  name: string;
  shortName: string;
  subtitle: string;
  challenges: Challenge[];
}

export const CORE_CHECKLIST: CoreChecklistItem[] = [
  {
    groupId: 'word-move',
    keysLabel: '⌥ + ← / →',
    description: 'Move cursor by word',
    shortcutIds: ['opt-left', 'opt-right'],
  },
  {
    groupId: 'line-move',
    keysLabel: '⌘ + ← / →',
    description: 'Jump to line start or end',
    shortcutIds: ['cmd-left', 'cmd-right'],
  },
  {
    groupId: 'doc-move',
    keysLabel: '⌘ + ↑ / ↓',
    description: 'Jump to document start or end',
    shortcutIds: ['cmd-up', 'cmd-down'],
  },
  {
    groupId: 'word-select',
    keysLabel: '⌥ + ⇧ + ← / →',
    description: 'Select text by word',
    shortcutIds: ['opt-shift-left', 'opt-shift-right'],
  },
  {
    groupId: 'line-select',
    keysLabel: '⌘ + ⇧ + ← / →',
    description: 'Select to line start or end',
    shortcutIds: ['cmd-shift-left', 'cmd-shift-right'],
  },
  {
    groupId: 'word-delete',
    keysLabel: '⌥ + ⌫',
    description: 'Delete previous word',
    shortcutIds: ['opt-delete'],
  },
  {
    groupId: 'undo',
    keysLabel: '⌘ + Z',
    description: 'Undo the last edit',
    shortcutIds: ['cmd-z'],
  },
  {
    groupId: 'emoji',
    keysLabel: '⌃ + ⌘ + Space',
    description: 'Insert emoji or symbol',
    shortcutIds: ['ctrl-cmd-space'],
  },
];

export const ALL_SHORTCUT_CATALOG: ShortcutMeta[] = [
  // Stage 1: Core 8 (13 items)
  { id: 'opt-left', stageId: 1, category: 'core8', label: 'Option + ←', keys: ['⌥', '←'], description: 'Move left one word' },
  { id: 'opt-right', stageId: 1, category: 'core8', label: 'Option + →', keys: ['⌥', '→'], description: 'Move right one word' },
  { id: 'cmd-left', stageId: 1, category: 'core8', label: 'Command + ←', keys: ['⌘', '←'], description: 'Jump to start of line' },
  { id: 'cmd-right', stageId: 1, category: 'core8', label: 'Command + →', keys: ['⌘', '→'], description: 'Jump to end of line' },
  { id: 'cmd-up', stageId: 1, category: 'core8', label: 'Command + ↑', keys: ['⌘', '↑'], description: 'Jump to start of document' },
  { id: 'cmd-down', stageId: 1, category: 'core8', label: 'Command + ↓', keys: ['⌘', '↓'], description: 'Jump to end of document' },
  { id: 'opt-shift-left', stageId: 1, category: 'core8', label: 'Option + Shift + ←', keys: ['⌥', '⇧', '←'], description: 'Select one word left' },
  { id: 'opt-shift-right', stageId: 1, category: 'core8', label: 'Option + Shift + →', keys: ['⌥', '⇧', '→'], description: 'Select one word right' },
  { id: 'cmd-shift-left', stageId: 1, category: 'core8', label: 'Command + Shift + ←', keys: ['⌘', '⇧', '←'], description: 'Select to start of line' },
  { id: 'cmd-shift-right', stageId: 1, category: 'core8', label: 'Command + Shift + →', keys: ['⌘', '⇧', '→'], description: 'Select to end of line' },
  { id: 'opt-delete', stageId: 1, category: 'core8', label: 'Option + Delete', keys: ['⌥', '⌫'], description: 'Delete word to the left' },
  { id: 'cmd-z', stageId: 1, category: 'core8', label: 'Command + Z', keys: ['⌘', 'Z'], description: 'Undo last change' },
  { id: 'ctrl-cmd-space', stageId: 1, category: 'core8', label: 'Control + Command + Space', keys: ['⌃', '⌘', 'Space'], description: 'Open emoji & symbols picker' },

  // Stage 2: Full Basics (15 items)
  { id: 'left', stageId: 2, category: 'move', label: '←', keys: ['←'], description: 'Move left one character' },
  { id: 'right', stageId: 2, category: 'move', label: '→', keys: ['→'], description: 'Move right one character' },
  { id: 'shift-left', stageId: 2, category: 'select', label: 'Shift + ←', keys: ['⇧', '←'], description: 'Select one character left' },
  { id: 'shift-right', stageId: 2, category: 'select', label: 'Shift + →', keys: ['⇧', '→'], description: 'Select one character right' },
  { id: 'cmd-shift-up', stageId: 2, category: 'select', label: 'Command + Shift + ↑', keys: ['⌘', '⇧', '↑'], description: 'Select to start of document' },
  { id: 'cmd-shift-down', stageId: 2, category: 'select', label: 'Command + Shift + ↓', keys: ['⌘', '⇧', '↓'], description: 'Select to end of document' },
  { id: 'delete', stageId: 2, category: 'delete', label: 'Delete', keys: ['⌫'], description: 'Delete character to the left' },
  { id: 'fn-delete', stageId: 2, category: 'delete', label: 'Fn + Delete', keys: ['Fn', '⌫'], description: 'Delete character to the right' },
  { id: 'opt-fn-delete', stageId: 2, category: 'delete', label: 'Option + Fn + Delete', keys: ['⌥', 'Fn', '⌫'], description: 'Delete word to the right' },
  { id: 'cmd-delete', stageId: 2, category: 'delete', label: 'Command + Delete', keys: ['⌘', '⌫'], description: 'Delete to start of current line' },
  { id: 'ctrl-k', stageId: 2, category: 'delete', label: 'Control + K', keys: ['⌃', 'K'], description: 'Delete to end of current line' },
  { id: 'cmd-a', stageId: 2, category: 'edit', label: 'Command + A', keys: ['⌘', 'A'], description: 'Select all text' },
  { id: 'cmd-c-v', stageId: 2, category: 'edit', label: 'Command + C / V', keys: ['⌘', 'C', '⌘', 'V'], description: 'Copy and paste selection' },
  { id: 'cmd-x-v', stageId: 2, category: 'edit', label: 'Command + X / V', keys: ['⌘', 'X', '⌘', 'V'], description: 'Cut and paste selection' },
  { id: 'cmd-shift-z', stageId: 2, category: 'edit', label: 'Command + Shift + Z', keys: ['⌘', '⇧', 'Z'], description: 'Redo undone change' },

  // Stage 3: Advanced Emacs (7 new items + ctrl-k also drilled in Stage 3)
  { id: 'ctrl-a', stageId: 3, category: 'emacs', label: 'Control + A', keys: ['⌃', 'A'], description: 'Move to start of current line' },
  { id: 'ctrl-e', stageId: 3, category: 'emacs', label: 'Control + E', keys: ['⌃', 'E'], description: 'Move to end of current line' },
  { id: 'ctrl-p', stageId: 3, category: 'emacs', label: 'Control + P', keys: ['⌃', 'P'], description: 'Move cursor up one line' },
  { id: 'ctrl-n', stageId: 3, category: 'emacs', label: 'Control + N', keys: ['⌃', 'N'], description: 'Move cursor down one line' },
  { id: 'ctrl-b', stageId: 3, category: 'emacs', label: 'Control + B', keys: ['⌃', 'B'], description: 'Move cursor left one character' },
  { id: 'ctrl-f', stageId: 3, category: 'emacs', label: 'Control + F', keys: ['⌃', 'F'], description: 'Move cursor right one character' },
  { id: 'ctrl-d', stageId: 3, category: 'emacs', label: 'Control + D', keys: ['⌃', 'D'], description: 'Delete character to the right' },
];

export const CORE_SHORTCUT_CATALOG: ShortcutMeta[] = ALL_SHORTCUT_CATALOG.filter(
  (item) => item.stageId === 1,
);

const SINGLE_LINE_SENTENCES = [
  'Hello world welcome to macOS',
  'Fast typing saves time daily',
  'Keep hands on the home row',
  'Clean drafts feel effortless',
  'Jump words without the mouse',
  'Short drills build real speed',
  'Move fast across every line',
  'Three keys unlock smooth text',
];

const MULTI_LINE_DOCS = [
  'Draft notes for version two\nCheck focus inside each panel\nShip build before Friday noon',
  'Review pull request feedback\nVerify jump accuracy on macOS\nUpdate notes before release',
  'Write short clear guide lines\nTest selection across lines\nArchive old drafts to vault',
  'Prepare sprint demo points\nPractice keyboard workflows\nShare feedback after review',
];

const EMOJI_PROMPTS = [
  'Release shipped cleanly ',
  'Coffee break starts now ',
  'Keyboard streak unlocked ',
  'All tests passed today ',
];

const COPY_PASTE_PAIRS = [
  { word: 'echo ', rest: 'fast ' },
  { word: 'ship ', rest: 'clean ' },
  { word: 'jump ', rest: 'quick ' },
];

const CUT_PASTE_PAIRS = [
  { first: 'second ', second: 'first ' },
  { first: 'world ', second: 'hello ' },
  { first: 'notes ', second: 'draft ' },
];

function getWordSpans(line: string): Array<{ word: string; start: number; end: number }> {
  const spans: Array<{ word: string; start: number; end: number }> = [];
  const regex = /\S+/g;
  let match = regex.exec(line);
  while (match !== null) {
    spans.push({
      word: match[0],
      start: match.index,
      end: match.index + match[0].length,
    });
    match = regex.exec(line);
  }
  return spans;
}

function pick<T>(items: T[], rng: () => number): T {
  const index = Math.min(items.length - 1, Math.floor(rng() * items.length));
  return items[index];
}

function buildShortcutChallenge(
  shortcutId: ShortcutId,
  id: string,
  hintPolicy: HintPolicy,
  rng: () => number,
  stageOverride?: StageId,
): Challenge {
  const singleLine = pick(SINGLE_LINE_SENTENCES, rng);
  const words = getWordSpans(singleLine);

  switch (shortcutId) {
    case 'opt-left': {
      const targetWord = words[words.length - 1];
      return {
        id,
        stageId: stageOverride ?? 1,
        shortcutId,
        title: 'Move left one word',
        instruction: `Jump left to the start of "${targetWord.word}"`,
        keys: ['⌥', '←'],
        initialText: singleLine,
        initialCursor: targetWord.end,
        goal: { kind: 'cursor', targetIndex: targetWord.start },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'arrow', maxConsecutive: 2 },
      };
    }

    case 'opt-right': {
      const targetWord = words[0];
      return {
        id,
        stageId: stageOverride ?? 1,
        shortcutId,
        title: 'Move right one word',
        instruction: `Jump right to the end of "${targetWord.word}"`,
        keys: ['⌥', '→'],
        initialText: singleLine,
        initialCursor: targetWord.start,
        goal: { kind: 'cursor', targetIndex: targetWord.end },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'arrow', maxConsecutive: 2 },
      };
    }

    case 'cmd-left':
      return {
        id,
        stageId: stageOverride ?? 1,
        shortcutId,
        title: 'Jump to line start',
        instruction: 'Move the cursor straight to the start of the line',
        keys: ['⌘', '←'],
        initialText: singleLine,
        initialCursor: singleLine.length,
        goal: { kind: 'cursor', targetIndex: 0 },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'arrow', maxConsecutive: 2 },
      };

    case 'cmd-right':
      return {
        id,
        stageId: stageOverride ?? 1,
        shortcutId,
        title: 'Jump to line end',
        instruction: 'Move the cursor straight to the end of the line',
        keys: ['⌘', '→'],
        initialText: singleLine,
        initialCursor: 0,
        goal: { kind: 'cursor', targetIndex: singleLine.length },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'arrow', maxConsecutive: 2 },
      };

    case 'cmd-up': {
      const doc = pick(MULTI_LINE_DOCS, rng);
      return {
        id,
        stageId: stageOverride ?? 1,
        shortcutId,
        title: 'Jump to document start',
        instruction: 'Move from the bottom straight to the top of the document',
        keys: ['⌘', '↑'],
        initialText: doc,
        initialCursor: doc.length,
        goal: { kind: 'cursor', targetIndex: 0 },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'arrow', maxConsecutive: 2 },
      };
    }

    case 'cmd-down': {
      const doc = pick(MULTI_LINE_DOCS, rng);
      return {
        id,
        stageId: stageOverride ?? 1,
        shortcutId,
        title: 'Jump to document end',
        instruction: 'Move from the top straight to the end of the document',
        keys: ['⌘', '↓'],
        initialText: doc,
        initialCursor: 0,
        goal: { kind: 'cursor', targetIndex: doc.length },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'arrow', maxConsecutive: 2 },
      };
    }

    case 'opt-shift-left': {
      const targetWord = words[words.length - 1];
      return {
        id,
        stageId: stageOverride ?? 1,
        shortcutId,
        title: 'Select word left',
        instruction: `Select the word "${targetWord.word}" to the left`,
        keys: ['⌥', '⇧', '←'],
        initialText: singleLine,
        initialCursor: targetWord.end,
        goal: { kind: 'selection', targetStart: targetWord.start, targetEnd: targetWord.end },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'shift-arrow', maxConsecutive: 2 },
      };
    }

    case 'opt-shift-right': {
      const targetWord = words[0];
      return {
        id,
        stageId: stageOverride ?? 1,
        shortcutId,
        title: 'Select word right',
        instruction: `Select the word "${targetWord.word}" to the right`,
        keys: ['⌥', '⇧', '→'],
        initialText: singleLine,
        initialCursor: targetWord.start,
        goal: { kind: 'selection', targetStart: targetWord.start, targetEnd: targetWord.end },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'shift-arrow', maxConsecutive: 2 },
      };
    }

    case 'cmd-shift-left':
      return {
        id,
        stageId: stageOverride ?? 1,
        shortcutId,
        title: 'Select to line start',
        instruction: 'Select from the cursor back to the start of the line',
        keys: ['⌘', '⇧', '←'],
        initialText: singleLine,
        initialCursor: singleLine.length,
        goal: { kind: 'selection', targetStart: 0, targetEnd: singleLine.length },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'shift-arrow', maxConsecutive: 2 },
      };

    case 'cmd-shift-right': {
      const anchorWord = words[1];
      return {
        id,
        stageId: stageOverride ?? 1,
        shortcutId,
        title: 'Select to line end',
        instruction: 'Select from the cursor to the end of the line',
        keys: ['⌘', '⇧', '→'],
        initialText: singleLine,
        initialCursor: anchorWord.start,
        goal: { kind: 'selection', targetStart: anchorWord.start, targetEnd: singleLine.length },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'shift-arrow', maxConsecutive: 2 },
      };
    }

    case 'opt-delete': {
      const lastWord = words[words.length - 1];
      const expectedText = singleLine.slice(0, lastWord.start);
      return {
        id,
        stageId: stageOverride ?? 1,
        shortcutId,
        title: 'Delete previous word',
        instruction: `Delete "${lastWord.word}" with one word-delete shortcut`,
        keys: ['⌥', '⌫'],
        initialText: singleLine,
        initialCursor: singleLine.length,
        goal: { kind: 'text', targetText: expectedText },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'backspace', maxConsecutive: 1 },
      };
    }

    case 'cmd-z': {
      const lastWord = words[words.length - 1];
      const brokenText = singleLine.slice(0, lastWord.start);
      return {
        id,
        stageId: stageOverride ?? 1,
        shortcutId,
        title: 'Undo accidental edit',
        instruction: `"${lastWord.word}" was deleted — undo to restore the line`,
        keys: ['⌘', 'Z'],
        initialText: brokenText,
        initialCursor: brokenText.length,
        preUndoText: singleLine,
        preUndoCursor: singleLine.length,
        goal: { kind: 'text', targetText: singleLine },
        hintPolicy,
      };
    }

    case 'ctrl-cmd-space': {
      const prompt = pick(EMOJI_PROMPTS, rng);
      return {
        id,
        stageId: stageOverride ?? 1,
        shortcutId,
        title: 'Insert an emoji or symbol',
        instruction: 'Open the emoji picker and insert any emoji at the cursor',
        keys: ['⌃', '⌘', 'Space'],
        initialText: prompt,
        initialCursor: prompt.length,
        goal: { kind: 'emoji' },
        hintPolicy,
      };
    }

    // Stage 2: Full Basics
    case 'left': {
      const anchor = words[1].start + 1;
      return {
        id,
        stageId: stageOverride ?? 2,
        shortcutId,
        title: 'Move left one character',
        instruction: 'Nudge the cursor one character left to the target',
        keys: ['←'],
        initialText: singleLine,
        initialCursor: anchor,
        goal: { kind: 'cursor', targetIndex: anchor - 1 },
        hintPolicy,
      };
    }

    case 'right': {
      const anchor = words[1].start;
      return {
        id,
        stageId: stageOverride ?? 2,
        shortcutId,
        title: 'Move right one character',
        instruction: 'Nudge the cursor one character right to the target',
        keys: ['→'],
        initialText: singleLine,
        initialCursor: anchor,
        goal: { kind: 'cursor', targetIndex: anchor + 1 },
        hintPolicy,
      };
    }

    case 'shift-left': {
      const end = words[0].end;
      return {
        id,
        stageId: stageOverride ?? 2,
        shortcutId,
        title: 'Select one character left',
        instruction: `Select only the last letter of "${words[0].word}"`,
        keys: ['⇧', '←'],
        initialText: singleLine,
        initialCursor: end,
        goal: { kind: 'selection', targetStart: end - 1, targetEnd: end },
        hintPolicy,
      };
    }

    case 'shift-right': {
      const start = words[0].start;
      return {
        id,
        stageId: stageOverride ?? 2,
        shortcutId,
        title: 'Select one character right',
        instruction: `Select only the first letter of "${words[0].word}"`,
        keys: ['⇧', '→'],
        initialText: singleLine,
        initialCursor: start,
        goal: { kind: 'selection', targetStart: start, targetEnd: start + 1 },
        hintPolicy,
      };
    }

    case 'cmd-shift-up': {
      const doc = pick(MULTI_LINE_DOCS, rng);
      const line2Start = doc.indexOf('\n') + 1;
      return {
        id,
        stageId: stageOverride ?? 2,
        shortcutId,
        title: 'Select to document start',
        instruction: 'Select from the start of line 2 up to the very top',
        keys: ['⌘', '⇧', '↑'],
        initialText: doc,
        initialCursor: line2Start,
        goal: { kind: 'selection', targetStart: 0, targetEnd: line2Start },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'shift-arrow', maxConsecutive: 2 },
      };
    }

    case 'cmd-shift-down': {
      const doc = pick(MULTI_LINE_DOCS, rng);
      const line2Start = doc.indexOf('\n') + 1;
      return {
        id,
        stageId: stageOverride ?? 2,
        shortcutId,
        title: 'Select to document end',
        instruction: 'Select from the start of line 2 down to the very end',
        keys: ['⌘', '⇧', '↓'],
        initialText: doc,
        initialCursor: line2Start,
        goal: { kind: 'selection', targetStart: line2Start, targetEnd: doc.length },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'shift-arrow', maxConsecutive: 2 },
      };
    }

    case 'delete': {
      const typoText = `${singleLine.slice(0, words[0].end)}x${singleLine.slice(words[0].end)}`;
      return {
        id,
        stageId: stageOverride ?? 2,
        shortcutId,
        title: 'Delete left character',
        instruction: 'Remove the stray "x" to the left of the cursor',
        keys: ['⌫'],
        initialText: typoText,
        initialCursor: words[0].end + 1,
        goal: { kind: 'text', targetText: singleLine },
        hintPolicy,
      };
    }

    case 'fn-delete': {
      const typoText = `${singleLine.slice(0, words[0].end)}x${singleLine.slice(words[0].end)}`;
      return {
        id,
        stageId: stageOverride ?? 2,
        shortcutId,
        title: 'Forward delete right character',
        instruction: 'Delete the stray "x" to the right of the cursor',
        keys: ['Fn', '⌫'],
        initialText: typoText,
        initialCursor: words[0].end,
        goal: { kind: 'text', targetText: singleLine },
        hintPolicy,
      };
    }

    case 'opt-fn-delete': {
      const firstWord = words[0];
      const secondWord = words[1];
      const expectedText = singleLine.slice(0, firstWord.end) + singleLine.slice(secondWord.end);
      return {
        id,
        stageId: stageOverride ?? 2,
        shortcutId,
        title: 'Delete word to the right',
        instruction: `Forward-delete "${secondWord.word}" to the right of the cursor`,
        keys: ['⌥', 'Fn', '⌫'],
        initialText: singleLine,
        initialCursor: firstWord.end,
        goal: { kind: 'text', targetText: expectedText },
        hintPolicy,
      };
    }

    case 'cmd-delete': {
      const doc = pick(MULTI_LINE_DOCS, rng);
      const lines = doc.split('\n');
      const line2Words = getWordSpans(lines[1]);
      const cutCol = line2Words[1].start;
      const line2Start = lines[0].length + 1;
      const expectedDoc = `${lines[0]}\n${lines[1].slice(cutCol)}\n${lines[2]}`;
      return {
        id,
        stageId: stageOverride ?? 2,
        shortcutId,
        title: 'Delete to line start',
        instruction: `Delete "${lines[1].slice(0, cutCol).trim()}" back to the start of line 2`,
        keys: ['⌘', '⌫'],
        initialText: doc,
        initialCursor: line2Start + cutCol,
        goal: { kind: 'text', targetText: expectedDoc },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'backspace', maxConsecutive: 2 },
      };
    }

    case 'ctrl-k': {
      const doc = pick(MULTI_LINE_DOCS, rng);
      const lines = doc.split('\n');
      const firstLineWords = getWordSpans(lines[0]);
      const keepEnd = firstLineWords[0].end;
      const expectedDoc = `${lines[0].slice(0, keepEnd)}\n${lines[1]}\n${lines[2]}`;
      return {
        id,
        stageId: stageOverride ?? 2,
        shortcutId,
        title: 'Kill to line end',
        instruction: 'Delete everything from the cursor to the end of line 1',
        keys: ['⌃', 'K'],
        initialText: doc,
        initialCursor: keepEnd,
        goal: { kind: 'text', targetText: expectedDoc },
        hintPolicy,
      };
    }

    case 'cmd-a': {
      const doc = pick(MULTI_LINE_DOCS, rng);
      return {
        id,
        stageId: stageOverride ?? 2,
        shortcutId,
        title: 'Select entire document',
        instruction: 'Select every line in the editor at once',
        keys: ['⌘', 'A'],
        initialText: doc,
        initialCursor: Math.floor(doc.length / 2),
        goal: { kind: 'selection', targetStart: 0, targetEnd: doc.length },
        hintPolicy,
      };
    }

    case 'cmd-c-v': {
      const pair = pick(COPY_PASTE_PAIRS, rng);
      const initialText = `${pair.word}${pair.rest}`;
      const targetText = `${pair.word}${pair.rest}${pair.word}`;
      return {
        id,
        stageId: stageOverride ?? 2,
        shortcutId,
        title: 'Copy and paste selection',
        instruction: `Copy "${pair.word.trim()}", jump to line end (⌘→), and paste`,
        keys: ['⌘', 'C', '⌘', 'V'],
        comboSteps: [['⌘', 'C'], ['⌘', '→'], ['⌘', 'V']],
        initialText,
        initialCursor: 0,
        initialSelectionEnd: pair.word.length,
        goal: { kind: 'text', targetText },
        hintPolicy,
      };
    }

    case 'cmd-x-v': {
      const pair = pick(CUT_PASTE_PAIRS, rng);
      const initialText = `${pair.first}${pair.second}`;
      const targetText = `${pair.second}${pair.first}`;
      return {
        id,
        stageId: stageOverride ?? 2,
        shortcutId,
        title: 'Cut and paste to reorder',
        instruction: `Cut "${pair.first.trim()}", jump to line end (⌘→), and paste`,
        keys: ['⌘', 'X', '⌘', 'V'],
        comboSteps: [['⌘', 'X'], ['⌘', '→'], ['⌘', 'V']],
        initialText,
        initialCursor: 0,
        initialSelectionEnd: pair.first.length,
        goal: { kind: 'text', targetText },
        hintPolicy,
      };
    }

    case 'cmd-shift-z': {
      const lastWord = words[words.length - 1];
      const undoneText = singleLine.slice(0, lastWord.start);
      return {
        id,
        stageId: stageOverride ?? 2,
        shortcutId,
        title: 'Redo undone edit',
        instruction: `Bring back "${lastWord.word}" with Redo`,
        keys: ['⌘', '⇧', 'Z'],
        initialText: undoneText,
        initialCursor: undoneText.length,
        preRedoText: singleLine,
        preRedoCursor: singleLine.length,
        goal: { kind: 'text', targetText: singleLine },
        hintPolicy,
      };
    }

    // Stage 3: Advanced Emacs
    case 'ctrl-a': {
      const doc = pick(MULTI_LINE_DOCS, rng);
      const lines = doc.split('\n');
      const line2Start = lines[0].length + 1;
      return {
        id,
        stageId: stageOverride ?? 3,
        shortcutId,
        title: 'Emacs: start of line',
        instruction: 'Jump to the start of line 2 without leaving the home row',
        keys: ['⌃', 'A'],
        initialText: doc,
        initialCursor: line2Start + lines[1].length,
        goal: { kind: 'cursor', targetIndex: line2Start },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'arrow', maxConsecutive: 2 },
      };
    }

    case 'ctrl-e': {
      const doc = pick(MULTI_LINE_DOCS, rng);
      const lines = doc.split('\n');
      const line2Start = lines[0].length + 1;
      return {
        id,
        stageId: stageOverride ?? 3,
        shortcutId,
        title: 'Emacs: end of line',
        instruction: 'Jump to the end of line 2 using Control + E',
        keys: ['⌃', 'E'],
        initialText: doc,
        initialCursor: line2Start,
        goal: { kind: 'cursor', targetIndex: line2Start + lines[1].length },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'arrow', maxConsecutive: 2 },
      };
    }

    case 'ctrl-p': {
      const doc = pick(MULTI_LINE_DOCS, rng);
      const lines = doc.split('\n');
      const line2Start = lines[0].length + 1;
      const col = 5;
      return {
        id,
        stageId: stageOverride ?? 3,
        shortcutId,
        title: 'Emacs: previous line',
        instruction: 'Move the cursor up one line with Control + P',
        keys: ['⌃', 'P'],
        initialText: doc,
        initialCursor: line2Start + col,
        goal: { kind: 'cursor', targetIndex: col },
        hintPolicy,
      };
    }

    case 'ctrl-n': {
      const doc = pick(MULTI_LINE_DOCS, rng);
      const lines = doc.split('\n');
      const line2Start = lines[0].length + 1;
      const line3Start = line2Start + lines[1].length + 1;
      const col = 5;
      return {
        id,
        stageId: stageOverride ?? 3,
        shortcutId,
        title: 'Emacs: next line',
        instruction: 'Move the cursor down one line with Control + N',
        keys: ['⌃', 'N'],
        initialText: doc,
        initialCursor: line2Start + col,
        goal: { kind: 'cursor', targetIndex: line3Start + col },
        hintPolicy,
      };
    }

    case 'ctrl-b': {
      const anchor = words[1].start + 2;
      return {
        id,
        stageId: stageOverride ?? 3,
        shortcutId,
        title: 'Emacs: backward one char',
        instruction: 'Move one character left using Control + B',
        keys: ['⌃', 'B'],
        initialText: singleLine,
        initialCursor: anchor,
        goal: { kind: 'cursor', targetIndex: anchor - 1 },
        hintPolicy,
      };
    }

    case 'ctrl-f': {
      const anchor = words[1].start;
      return {
        id,
        stageId: stageOverride ?? 3,
        shortcutId,
        title: 'Emacs: forward one char',
        instruction: 'Move one character right using Control + F',
        keys: ['⌃', 'F'],
        initialText: singleLine,
        initialCursor: anchor,
        goal: { kind: 'cursor', targetIndex: anchor + 1 },
        hintPolicy,
      };
    }

    case 'ctrl-d': {
      const typoText = `${singleLine.slice(0, words[0].end)}z${singleLine.slice(words[0].end)}`;
      return {
        id,
        stageId: stageOverride ?? 3,
        shortcutId,
        title: 'Emacs: delete right char',
        instruction: 'Delete the stray "z" ahead of the cursor using Control + D',
        keys: ['⌃', 'D'],
        initialText: typoText,
        initialCursor: words[0].end,
        goal: { kind: 'text', targetText: singleLine },
        hintPolicy,
      };
    }

    // Stage 4: Multi-step Combos
    case 'combo-end-delete':
      return {
        id,
        stageId: 4,
        shortcutId,
        title: 'Jump to end & drop trailing word',
        instruction: 'Jump to line end and delete the wrong word "extra"',
        keys: ['⌘', '→', '⌥', '⌫'],
        comboSteps: [['⌘', '→'], ['⌥', '⌫']],
        initialText: 'Clean drafts feel extra',
        initialCursor: 0,
        goal: { kind: 'text', targetText: 'Clean drafts feel ' },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'arrow', maxConsecutive: 2 },
      };

    case 'combo-word-fix':
      return {
        id,
        stageId: 4,
        shortcutId,
        title: 'Jump back & remove duplicate',
        instruction: 'Jump left before "today" and delete the extra "fast"',
        keys: ['⌥', '←', '⌥', '⌫'],
        comboSteps: [['⌥', '←'], ['⌥', '⌫']],
        initialText: 'Ship fast fast today',
        initialCursor: 20,
        goal: { kind: 'text', targetText: 'Ship fast today' },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'arrow', maxConsecutive: 2 },
      };

    case 'combo-select-trim':
      return {
        id,
        stageId: 4,
        shortcutId,
        title: 'Select to line end & clear',
        instruction: 'Select from the cursor to line end and delete the suffix',
        keys: ['⌘', '⇧', '→', '⌫'],
        comboSteps: [['⌘', '⇧', '→'], ['⌫']],
        initialText: 'Keep this remove extra tail',
        initialCursor: 9,
        goal: { kind: 'text', targetText: 'Keep this' },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'shift-arrow', maxConsecutive: 2 },
      };

    case 'combo-copy-dup':
      return {
        id,
        stageId: 4,
        shortcutId,
        title: 'Select, copy & append word',
        instruction: 'Select "go", copy it, jump to line end, and paste',
        keys: ['⌥', '⇧', '→', '⌘', 'C'],
        comboSteps: [['⌥', '⇧', '→'], ['⌘', 'C'], ['⌘', '→'], ['⌘', 'V']],
        initialText: 'go fast ',
        initialCursor: 0,
        goal: { kind: 'text', targetText: 'go fast go' },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'arrow', maxConsecutive: 2 },
      };

    case 'combo-cut-reorder':
      return {
        id,
        stageId: 4,
        shortcutId,
        title: 'Cut tail & move to start',
        instruction: 'Select "hello " to line end, cut it, jump to line start, and paste',
        keys: ['⌘', '⇧', '→', '⌘', 'X'],
        comboSteps: [['⌘', '⇧', '→'], ['⌘', 'X'], ['⌘', '←'], ['⌘', 'V']],
        initialText: 'world hello ',
        initialCursor: 6,
        goal: { kind: 'text', targetText: 'hello world ' },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'shift-arrow', maxConsecutive: 2 },
      };

    case 'combo-emacs-kill':
      return {
        id,
        stageId: 4,
        shortcutId,
        title: 'Emacs home-row trim',
        instruction: 'Jump to line start (⌃A), jump past "Draft" (⌥→), kill rest (⌃K)',
        keys: ['⌃', 'A', '⌥', '→', '⌃', 'K'],
        comboSteps: [['⌃', 'A'], ['⌥', '→'], ['⌃', 'K']],
        initialText: 'Draft note to remove\nKeep me',
        initialCursor: 10,
        goal: { kind: 'text', targetText: 'Draft\nKeep me' },
        hintPolicy,
        cheatRule: { disallowedSingleStep: 'arrow', maxConsecutive: 2 },
      };
  }
}

export const STAGE_ONE_CHALLENGES: Challenge[] = [
  buildShortcutChallenge('opt-left', 's1-1', 'always', () => 0),
  buildShortcutChallenge('opt-right', 's1-2', 'always', () => 0.15),
  buildShortcutChallenge('cmd-left', 's1-3', 'always', () => 0.3),
  buildShortcutChallenge('cmd-right', 's1-4', 'always', () => 0.45),
  buildShortcutChallenge('cmd-up', 's1-5', 'always', () => 0.1),
  buildShortcutChallenge('cmd-down', 's1-6', 'always', () => 0.55),
  buildShortcutChallenge('opt-shift-left', 's1-7', 'always', () => 0.65),
  buildShortcutChallenge('cmd-shift-right', 's1-8', 'always', () => 0.75),
  buildShortcutChallenge('opt-delete', 's1-9', 'always', () => 0.85),
  buildShortcutChallenge('cmd-z', 's1-10', 'always', () => 0.2),
  buildShortcutChallenge('ctrl-cmd-space', 's1-11', 'always', () => 0.4),
];

export const STAGE_TWO_CHALLENGES: Challenge[] = [
  buildShortcutChallenge('left', 's2-1', 'always', () => 0.1),
  buildShortcutChallenge('right', 's2-2', 'always', () => 0.2),
  buildShortcutChallenge('shift-left', 's2-3', 'always', () => 0.3),
  buildShortcutChallenge('shift-right', 's2-4', 'always', () => 0.4),
  buildShortcutChallenge('cmd-shift-up', 's2-5', 'always', () => 0.1),
  buildShortcutChallenge('cmd-shift-down', 's2-6', 'always', () => 0.5),
  buildShortcutChallenge('delete', 's2-7', 'always', () => 0.6),
  buildShortcutChallenge('fn-delete', 's2-8', 'always', () => 0.7),
  buildShortcutChallenge('opt-fn-delete', 's2-9', 'always', () => 0.2),
  buildShortcutChallenge('cmd-delete', 's2-10', 'always', () => 0.3),
  buildShortcutChallenge('ctrl-k', 's2-11', 'always', () => 0.4),
  buildShortcutChallenge('cmd-a', 's2-12', 'always', () => 0.5),
  buildShortcutChallenge('cmd-c-v', 's2-13', 'always', () => 0.1),
  buildShortcutChallenge('cmd-x-v', 's2-14', 'always', () => 0.2),
  buildShortcutChallenge('cmd-shift-z', 's2-15', 'always', () => 0.8),
];

export const STAGE_THREE_CHALLENGES: Challenge[] = [
  buildShortcutChallenge('ctrl-a', 's3-1', 'always', () => 0.1, 3),
  buildShortcutChallenge('ctrl-e', 's3-2', 'always', () => 0.35, 3),
  buildShortcutChallenge('ctrl-p', 's3-3', 'always', () => 0.6, 3),
  buildShortcutChallenge('ctrl-n', 's3-4', 'always', () => 0.85, 3),
  buildShortcutChallenge('ctrl-b', 's3-5', 'always', () => 0.2, 3),
  buildShortcutChallenge('ctrl-f', 's3-6', 'always', () => 0.5, 3),
  buildShortcutChallenge('ctrl-d', 's3-7', 'always', () => 0.75, 3),
  buildShortcutChallenge('ctrl-k', 's3-8', 'always', () => 0.15, 3),
];

export const STAGE_FOUR_CHALLENGES: Challenge[] = [
  buildShortcutChallenge('combo-end-delete', 's4-1', 'always', () => 0),
  buildShortcutChallenge('combo-word-fix', 's4-2', 'always', () => 0),
  buildShortcutChallenge('combo-select-trim', 's4-3', 'always', () => 0),
  buildShortcutChallenge('combo-copy-dup', 's4-4', 'always', () => 0),
  buildShortcutChallenge('combo-cut-reorder', 's4-5', 'always', () => 0),
  buildShortcutChallenge('combo-emacs-kill', 's4-6', 'always', () => 0),
];

export const STAGES: StageDefinition[] = [
  {
    id: 1,
    name: 'Stage 1 · Core 8',
    shortName: '1. Core 8',
    subtitle: 'High-leverage word, line, selection, delete & undo',
    challenges: STAGE_ONE_CHALLENGES,
  },
  {
    id: 2,
    name: 'Stage 2 · Full Basics',
    shortName: '2. Basics',
    subtitle: 'Fine nudge, forward delete, line delete, clipboard & redo',
    challenges: STAGE_TWO_CHALLENGES,
  },
  {
    id: 3,
    name: 'Stage 3 · Emacs Control',
    shortName: '3. Emacs ⌃',
    subtitle: 'Home-row Control bindings for native inputs & terminal',
    challenges: STAGE_THREE_CHALLENGES,
  },
  {
    id: 4,
    name: 'Stage 4 · Real Combos',
    shortName: '4. Combos',
    subtitle: 'Chain multiple shortcuts together with zero mouse',
    challenges: STAGE_FOUR_CHALLENGES,
  },
];

let drillCounter = 0;

export function generateDrillChallenge(
  shortcutIds: ShortcutId[],
  rng: () => number = Math.random,
  showHint: boolean = true,
): Challenge {
  const pool: ShortcutId[] = shortcutIds.length > 0 ? shortcutIds : ['opt-left'];
  const chosenId = pick(pool, rng);
  drillCounter += 1;
  return buildShortcutChallenge(
    chosenId,
    `drill-${chosenId}-${drillCounter}`,
    showHint ? 'always' : 'hidden',
    rng,
  );
}
