import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { detectCheatAttempt } from '../engine/antiCheat';
import { evaluateChallengeState, isEmojiPickerShortcut } from '../engine/evaluator';
import { applyMacosEditingKey } from '../engine/macosTextOps';
import type { Challenge, EditorState } from '../engine/types';

interface ShortcutEditorProps {
  challenge: Challenge;
  feedbackState: 'idle' | 'success' | 'warning';
  onComplete: () => void;
  onCheat: (reason: string) => void;
  onMouseBlocked: () => void;
}

const FALLBACK_EMOJIS = ['🚀', '✨', '🎉', '⌨️', '🔥', '💡', '✅', '👏'];

function computeDeletedRange(initialText: string, targetText: string): [number, number] | null {
  if (targetText.length >= initialText.length) return null;
  let prefix = 0;
  while (prefix < targetText.length && initialText[prefix] === targetText[prefix]) {
    prefix += 1;
  }
  let suffix = 0;
  while (
    suffix < targetText.length - prefix &&
    initialText[initialText.length - 1 - suffix] === targetText[targetText.length - 1 - suffix]
  ) {
    suffix += 1;
  }
  const start = prefix;
  const end = initialText.length - suffix;
  return end > start ? [start, end] : null;
}

function renderTextWithCaret(
  slice: string,
  sliceOffset: number,
  caretIndex: number | null,
) {
  if (caretIndex === null || caretIndex < sliceOffset || caretIndex > sliceOffset + slice.length) {
    return slice;
  }
  const local = caretIndex - sliceOffset;
  return (
    <>
      {slice.slice(0, local)}
      <span className="current-caret-anchor" aria-hidden="true">
        <span className="current-caret-bar" />
      </span>
      {slice.slice(local)}
    </>
  );
}

function renderBackdrop(
  challenge: Challenge,
  currentText: string,
  selection: { start: number; end: number },
) {
  const { goal } = challenge;
  const caretIndex = selection.start === selection.end ? selection.start : null;

  if (goal.kind === 'cursor') {
    const idx = Math.min(goal.targetIndex, currentText.length);
    const before = currentText.slice(0, idx);
    const after = currentText.slice(idx);
    const caretInBefore = caretIndex !== null && caretIndex <= idx ? caretIndex : null;
    const caretInAfter = caretIndex !== null && caretIndex > idx ? caretIndex : null;

    return (
      <>
        <span>{renderTextWithCaret(before, 0, caretInBefore)}</span>
        <span className="target-marker-anchor" aria-hidden="true">
          <span className="target-marker-flag" />
          <span className="target-marker-slot" />
        </span>
        <span>{renderTextWithCaret(after, idx, caretInAfter)}</span>
      </>
    );
  }

  if (goal.kind === 'selection') {
    const start = Math.min(goal.targetStart, currentText.length);
    const end = Math.min(goal.targetEnd, currentText.length);
    const before = currentText.slice(0, start);
    const middle = currentText.slice(start, end);
    const after = currentText.slice(end);
    const caretInBefore = caretIndex !== null && caretIndex < start ? caretIndex : null;
    const caretInMiddle =
      caretIndex !== null && caretIndex >= start && caretIndex <= end ? caretIndex : null;
    const caretInAfter = caretIndex !== null && caretIndex > end ? caretIndex : null;

    return (
      <>
        <span>{renderTextWithCaret(before, 0, caretInBefore)}</span>
        <mark className="target-selection-mark">
          {renderTextWithCaret(middle, start, caretInMiddle)}
        </mark>
        <span>{renderTextWithCaret(after, end, caretInAfter)}</span>
      </>
    );
  }

  if (goal.kind === 'text' && currentText === challenge.initialText) {
    if (challenge.preUndoText || challenge.preRedoText) {
      const missingTail = goal.targetText.slice(currentText.length);
      return (
        <>
          <span>{renderTextWithCaret(currentText, 0, caretIndex)}</span>
          <span className="target-ghost-text">{missingTail}</span>
        </>
      );
    }

    const delRange = computeDeletedRange(currentText, goal.targetText);
    if (delRange) {
      const [delStart, delEnd] = delRange;
      const before = currentText.slice(0, delStart);
      const removed = currentText.slice(delStart, delEnd);
      const after = currentText.slice(delEnd);
      const caretInBefore = caretIndex !== null && caretIndex < delStart ? caretIndex : null;
      const caretInRemoved =
        caretIndex !== null && caretIndex >= delStart && caretIndex <= delEnd ? caretIndex : null;
      const caretInAfter = caretIndex !== null && caretIndex > delEnd ? caretIndex : null;

      return (
        <>
          <span>{renderTextWithCaret(before, 0, caretInBefore)}</span>
          <mark className="target-delete-mark">
            {renderTextWithCaret(removed, delStart, caretInRemoved)}
          </mark>
          <span>{renderTextWithCaret(after, delEnd, caretInAfter)}</span>
        </>
      );
    }
  }

  if (goal.kind === 'emoji' && currentText === challenge.initialText) {
    return (
      <>
        <span>{renderTextWithCaret(currentText, 0, caretIndex)}</span>
        <span className="target-ghost-pill">+ emoji</span>
      </>
    );
  }

  return <span>{renderTextWithCaret(currentText, 0, caretIndex)}</span>;
}

export function ShortcutEditor({
  challenge,
  feedbackState,
  onComplete,
  onCheat,
  onMouseBlocked,
}: ShortcutEditorProps) {
  const initialSelEnd = challenge.initialSelectionEnd ?? challenge.initialCursor;
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const isReadyRef = useRef(false);
  const completedRef = useRef(false);
  const singleStepsRef = useRef(0);
  const lastSelectionRef = useRef<{ start: number; end: number }>({
    start: challenge.initialCursor,
    end: initialSelEnd,
  });

  const [text, setText] = useState(challenge.initialText);
  const [selection, setSelection] = useState<{ start: number; end: number }>({
    start: challenge.initialCursor,
    end: initialSelEnd,
  });
  const [isFocused, setIsFocused] = useState(true);
  const [undoAvailable, setUndoAvailable] = useState(Boolean(challenge.preUndoText));
  const [redoAvailable, setRedoAvailable] = useState(Boolean(challenge.preRedoText));
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [emojiCursor, setEmojiCursor] = useState(0);

  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;

    el.setSelectionRange(challenge.initialCursor, initialSelEnd);
    el.focus({ preventScroll: true });
    el.setSelectionRange(challenge.initialCursor, initialSelEnd);
    isReadyRef.current = true;
  }, [challenge.initialCursor, initialSelEnd]);

  // Prevent accidental browser Back/Forward on Cmd+ArrowLeft/Right anywhere on page
  useEffect(() => {
    const guardNavigation = (event: KeyboardEvent) => {
      if (event.metaKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        if (document.activeElement !== textareaRef.current) {
          event.preventDefault();
          textareaRef.current?.focus({ preventScroll: true });
        }
      }
    };
    window.addEventListener('keydown', guardNavigation);
    return () => window.removeEventListener('keydown', guardNavigation);
  }, []);

  const syncAndEvaluate = (nextState?: EditorState) => {
    if (!isReadyRef.current || completedRef.current) return;
    const el = textareaRef.current;
    if (!el) return;

    const current: EditorState = nextState ?? {
      text: el.value,
      selectionStart: el.selectionStart,
      selectionEnd: el.selectionEnd,
    };

    lastSelectionRef.current = {
      start: current.selectionStart,
      end: current.selectionEnd,
    };
    setSelection({ start: current.selectionStart, end: current.selectionEnd });

    if (evaluateChallengeState(challenge, current).completed) {
      completedRef.current = true;
      setEmojiPickerOpen(false);
      onComplete();
    }
  };

  const applyProgrammaticState = (next: EditorState) => {
    const el = textareaRef.current;
    setText(next.text);
    if (el) {
      el.value = next.text;
      el.setSelectionRange(next.selectionStart, next.selectionEnd);
    }
    syncAndEvaluate(next);
  };

  const insertEmojiAtCursor = (emoji: string) => {
    const el = textareaRef.current;
    const start = el ? el.selectionStart : lastSelectionRef.current.start;
    const end = el ? el.selectionEnd : lastSelectionRef.current.end;
    const nextText = `${text.slice(0, start)}${emoji}${text.slice(end)}`;
    const nextCursor = start + emoji.length;

    setEmojiPickerOpen(false);
    if (el) el.focus({ preventScroll: true });
    applyProgrammaticState({
      text: nextText,
      selectionStart: nextCursor,
      selectionEnd: nextCursor,
    });
  };

  const resetCurrentAttempt = () => {
    const el = textareaRef.current;
    singleStepsRef.current = 0;
    setEmojiPickerOpen(false);
    setText(challenge.initialText);
    setUndoAvailable(Boolean(challenge.preUndoText));
    setRedoAvailable(Boolean(challenge.preRedoText));
    const initialSel = { start: challenge.initialCursor, end: initialSelEnd };
    lastSelectionRef.current = initialSel;
    setSelection(initialSel);
    if (el) {
      el.value = challenge.initialText;
      el.setSelectionRange(challenge.initialCursor, initialSelEnd);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (completedRef.current) {
      event.preventDefault();
      return;
    }

    if (emojiPickerOpen) {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setEmojiCursor((i) => (i + 1) % FALLBACK_EMOJIS.length);
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setEmojiCursor((i) => (i - 1 + FALLBACK_EMOJIS.length) % FALLBACK_EMOJIS.length);
        return;
      }
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        insertEmojiAtCursor(FALLBACK_EMOJIS[emojiCursor]);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setEmojiPickerOpen(false);
        return;
      }
    }

    const keyPress = {
      key: event.code === 'Space' ? 'Space' : event.key,
      metaKey: event.metaKey,
      altKey: event.altKey,
      ctrlKey: event.ctrlKey,
      shiftKey: event.shiftKey,
    };

    if (challenge.goal.kind === 'emoji' && isEmojiPickerShortcut(keyPress)) {
      event.preventDefault();
      setEmojiPickerOpen(true);
      setEmojiCursor(0);
      return;
    }

    // Pre-seeded Undo (Cmd+Z)
    if (
      challenge.preUndoText !== undefined &&
      undoAvailable &&
      event.metaKey &&
      !event.shiftKey &&
      !event.altKey &&
      !event.ctrlKey &&
      event.key.toLowerCase() === 'z'
    ) {
      event.preventDefault();
      setUndoAvailable(false);
      const restoredCursor = challenge.preUndoCursor ?? challenge.preUndoText.length;
      applyProgrammaticState({
        text: challenge.preUndoText,
        selectionStart: restoredCursor,
        selectionEnd: restoredCursor,
      });
      return;
    }

    // Pre-seeded Redo (Cmd+Shift+Z)
    if (
      challenge.preRedoText !== undefined &&
      redoAvailable &&
      event.metaKey &&
      event.shiftKey &&
      !event.altKey &&
      !event.ctrlKey &&
      event.key.toLowerCase() === 'z'
    ) {
      event.preventDefault();
      setRedoAvailable(false);
      const restoredCursor = challenge.preRedoCursor ?? challenge.preRedoText.length;
      applyProgrammaticState({
        text: challenge.preRedoText,
        selectionStart: restoredCursor,
        selectionEnd: restoredCursor,
      });
      return;
    }

    // Deterministic macOS Cocoa bindings (Control+A/E/P/N/B/F/D/K, Cmd+Delete, Opt+Fn+Delete)
    const el = textareaRef.current;
    if (el) {
      const macosResult = applyMacosEditingKey(
        {
          text: el.value,
          selectionStart: el.selectionStart,
          selectionEnd: el.selectionEnd,
        },
        {
          key: event.key,
          metaKey: event.metaKey,
          altKey: event.altKey,
          ctrlKey: event.ctrlKey,
          shiftKey: event.shiftKey,
        },
      );
      if (macosResult !== null) {
        event.preventDefault();
        singleStepsRef.current = 0;
        applyProgrammaticState(macosResult);
        return;
      }
    }

    const cheatResult = detectCheatAttempt(
      challenge,
      {
        key: event.key,
        metaKey: event.metaKey,
        altKey: event.altKey,
        ctrlKey: event.ctrlKey,
        shiftKey: event.shiftKey,
      },
      singleStepsRef.current,
    );

    if (cheatResult.status === 'cheat') {
      event.preventDefault();
      resetCurrentAttempt();
      onCheat(cheatResult.reason ?? 'Use the target shortcut instead of single-step keys.');
      return;
    }

    singleStepsRef.current = cheatResult.nextSingleSteps;
    requestAnimationFrame(() => syncAndEvaluate());
  };

  const handleMouseDown = (event: React.MouseEvent<HTMLTextAreaElement>) => {
    event.preventDefault();
    const el = textareaRef.current;
    if (!el) return;

    if (document.activeElement !== el) {
      el.setSelectionRange(lastSelectionRef.current.start, lastSelectionRef.current.end);
      el.focus({ preventScroll: true });
      el.setSelectionRange(lastSelectionRef.current.start, lastSelectionRef.current.end);
      setIsFocused(true);
      return;
    }

    onMouseBlocked();
  };

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextText = event.target.value;
    setText(nextText);
    syncAndEvaluate({
      text: nextText,
      selectionStart: event.target.selectionStart,
      selectionEnd: event.target.selectionEnd,
    });
  };

  const lineCount = Math.max(1, challenge.initialText.split('\n').length);
  const showTargetPreview =
    challenge.goal.kind === 'text' &&
    Boolean(challenge.comboSteps) &&
    !challenge.preUndoText &&
    !challenge.preRedoText;

  return (
    <div
      className={`editor-surface editor-surface--${feedbackState} ${
        !isFocused ? 'editor-surface--unfocused' : ''
      }`}
      onClick={() => {
        const el = textareaRef.current;
        if (el && document.activeElement !== el) {
          el.setSelectionRange(lastSelectionRef.current.start, lastSelectionRef.current.end);
          el.focus({ preventScroll: true });
          el.setSelectionRange(lastSelectionRef.current.start, lastSelectionRef.current.end);
        }
      }}
    >
      <div className="editor-toolbar">
        <div className="editor-traffic-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="editor-caption">
          {isFocused ? 'Active editor · Mouse disabled' : 'Click here to refocus editor'}
        </span>
        <span className="editor-legend">
          <span className="legend-group">
            <span className="legend-dot legend-dot--caret" />
            Cursor
          </span>
          {challenge.goal.kind === 'cursor' && (
            <span className="legend-group">
              <span className="legend-dot legend-dot--target" />
              Target
            </span>
          )}
          {challenge.goal.kind === 'selection' && (
            <span className="legend-group">
              <span className="legend-dot legend-dot--select" />
              Target range
            </span>
          )}
          {challenge.goal.kind === 'text' && (challenge.preUndoText || challenge.preRedoText) && (
            <span className="legend-group">
              <span className="legend-dot legend-dot--ghost" />
              Restore text
            </span>
          )}
          {challenge.goal.kind === 'text' && !challenge.preUndoText && !challenge.preRedoText && (
            <span className="legend-group">
              <span className="legend-dot legend-dot--delete" />
              Edit target
            </span>
          )}
          {challenge.goal.kind === 'emoji' && (
            <span className="legend-group">
              <span className="legend-dot legend-dot--target" />
              Insert emoji
            </span>
          )}
        </span>
      </div>

      <div
        className="editor-canvas"
        style={{ minHeight: lineCount > 1 ? '148px' : '114px' }}
      >
        <div className="editor-backdrop" aria-hidden="true">
          {renderBackdrop(challenge, text, selection)}
          {'\u200b'}
        </div>
        <textarea
          ref={textareaRef}
          className="editor-textarea"
          value={text}
          rows={Math.max(2, lineCount)}
          wrap="off"
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          aria-label="macOS shortcut practice editor"
          onKeyDown={handleKeyDown}
          onChange={handleChange}
          onSelect={() => syncAndEvaluate()}
          onMouseDown={handleMouseDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
      </div>

      {showTargetPreview && challenge.goal.kind === 'text' && (
        <div className="target-preview-bar">
          <span className="target-preview-label">Target result</span>
          <code className="target-preview-code">
            {challenge.goal.targetText.replace(/\n/g, ' ↵ ')}
          </code>
        </div>
      )}

      {emojiPickerOpen && (
        <div
          className="emoji-popover"
          role="listbox"
          aria-label="Quick emoji picker"
          onMouseDown={(event) => event.preventDefault()}
        >
          <div className="emoji-popover-header">
            <span>Emoji &amp; Symbols (inline fallback)</span>
            <span className="emoji-popover-hint">← → choose · Enter insert · Esc close</span>
          </div>
          <div className="emoji-popover-grid">
            {FALLBACK_EMOJIS.map((emoji, idx) => (
              <button
                key={emoji}
                type="button"
                className={`emoji-option ${idx === emojiCursor ? 'is-active' : ''}`}
                onClick={() => insertEmojiAtCursor(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
