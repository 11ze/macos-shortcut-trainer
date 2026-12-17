export type ShortcutId =
  // Stage 1: Core 8
  | 'opt-left'
  | 'opt-right'
  | 'cmd-left'
  | 'cmd-right'
  | 'cmd-up'
  | 'cmd-down'
  | 'opt-shift-left'
  | 'opt-shift-right'
  | 'cmd-shift-left'
  | 'cmd-shift-right'
  | 'opt-delete'
  | 'cmd-z'
  | 'ctrl-cmd-space'
  // Stage 2: Full Basics
  | 'left'
  | 'right'
  | 'shift-left'
  | 'shift-right'
  | 'cmd-shift-up'
  | 'cmd-shift-down'
  | 'delete'
  | 'fn-delete'
  | 'opt-fn-delete'
  | 'cmd-delete'
  | 'ctrl-k'
  | 'cmd-a'
  | 'cmd-c-v'
  | 'cmd-x-v'
  | 'cmd-shift-z'
  // Stage 3: Advanced Emacs
  | 'ctrl-a'
  | 'ctrl-e'
  | 'ctrl-p'
  | 'ctrl-n'
  | 'ctrl-b'
  | 'ctrl-f'
  | 'ctrl-d'
  // Stage 4: Multi-step Combos
  | 'combo-end-delete'
  | 'combo-word-fix'
  | 'combo-select-trim'
  | 'combo-copy-dup'
  | 'combo-cut-reorder'
  | 'combo-emacs-kill';

export type StageId = 1 | 2 | 3 | 4;

export type ShortcutCategory = 'core8' | 'move' | 'select' | 'delete' | 'edit' | 'emacs';

export type HintPolicy = 'always' | 'delayed' | 'hidden';

export type ChallengeGoal =
  | { kind: 'cursor'; targetIndex: number }
  | { kind: 'selection'; targetStart: number; targetEnd: number }
  | { kind: 'text'; targetText: string; targetCursor?: number }
  | { kind: 'emoji' };

export interface Challenge {
  id: string;
  stageId: StageId;
  shortcutId: ShortcutId;
  title: string;
  instruction: string;
  keys: string[];
  /** Multi-step combo hint sequence shown as steps when present */
  comboSteps?: string[][];
  initialText: string;
  initialCursor: number;
  initialSelectionEnd?: number;
  preUndoText?: string;
  preUndoCursor?: number;
  preRedoText?: string;
  preRedoCursor?: number;
  goal: ChallengeGoal;
  hintPolicy: HintPolicy;
  cheatRule?: {
    disallowedSingleStep: 'arrow' | 'shift-arrow' | 'backspace';
    maxConsecutive: number;
  };
}

export interface EditorState {
  text: string;
  selectionStart: number;
  selectionEnd: number;
}

export interface KeyPress {
  key: string;
  metaKey: boolean;
  altKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
}
