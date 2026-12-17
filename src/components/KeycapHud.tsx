import { useEffect, useMemo, useState } from 'react';

interface KeycapHudProps {
  feedbackState: 'idle' | 'success' | 'warning';
  highlightKeys?: string[];
  contextKeys?: string[];
}

const LETTER_KEYS = new Set(['a', 'b', 'c', 'd', 'e', 'f', 'k', 'n', 'p', 'v', 'x', 'z']);

function normalizeEventKey(event: KeyboardEvent): string | null {
  if (event.key === 'Meta') return '⌘';
  if (event.key === 'Alt') return '⌥';
  if (event.key === 'Control') return '⌃';
  if (event.key === 'Shift') return '⇧';
  if (event.key === 'ArrowLeft') return '←';
  if (event.key === 'ArrowRight') return '→';
  if (event.key === 'ArrowUp') return '↑';
  if (event.key === 'ArrowDown') return '↓';
  if (event.key === 'Backspace') return '⌫';
  if (event.key === 'Delete') return 'Fn⌫';
  if (event.code === 'Space' || event.key === ' ') return 'Space';
  const lower = event.key.toLowerCase();
  if (LETTER_KEYS.has(lower)) return lower.toUpperCase();
  return null;
}

interface KeycapButtonProps {
  symbol: string;
  sublabel?: string;
  active: boolean;
  hinted: boolean;
  feedbackState: 'idle' | 'success' | 'warning';
  wide?: boolean;
  compact?: boolean;
}

function Keycap({
  symbol,
  sublabel,
  active,
  hinted,
  feedbackState,
  wide,
  compact,
}: KeycapButtonProps) {
  const isSingleLetter = !wide && !compact && !sublabel && symbol.length === 1;
  const classes = [
    'keycap',
    wide ? 'keycap--wide' : '',
    compact ? 'keycap--compact' : '',
    isSingleLetter ? 'keycap--letter' : '',
    active ? 'keycap--active' : '',
    active && feedbackState === 'success' ? 'keycap--success' : '',
    active && feedbackState === 'warning' ? 'keycap--warning' : '',
    hinted && !active ? 'keycap--hinted' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      <span className="keycap-symbol">{symbol}</span>
      {sublabel && <span className="keycap-sub">{sublabel}</span>}
    </div>
  );
}

interface ActionKeySpec {
  id: string;
  symbol: string;
  sublabel?: string;
  wide?: boolean;
}

export function KeycapHud({
  feedbackState,
  highlightKeys = [],
  contextKeys = [],
}: KeycapHudProps) {
  const [heldKeys, setHeldKeys] = useState<Set<string>>(() => new Set());
  const [flashKeys, setFlashKeys] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    let flashTimer: number | undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      const mapped = normalizeEventKey(event);
      const nextHeld = new Set<string>();
      if (event.ctrlKey) nextHeld.add('⌃');
      if (event.altKey) nextHeld.add('⌥');
      if (event.metaKey) nextHeld.add('⌘');
      if (event.shiftKey) nextHeld.add('⇧');
      if (mapped === 'Fn⌫') {
        nextHeld.add('Fn');
        nextHeld.add('⌫');
      } else if (mapped) {
        nextHeld.add(mapped);
      }

      setHeldKeys(nextHeld);
      setFlashKeys(new Set(nextHeld));

      window.clearTimeout(flashTimer);
      flashTimer = window.setTimeout(() => {
        setFlashKeys(new Set());
      }, 320);
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const mapped = normalizeEventKey(event);
      setHeldKeys((prev) => {
        const next = new Set(prev);
        if (mapped === 'Fn⌫') {
          next.delete('Fn');
          next.delete('⌫');
        } else if (mapped) {
          next.delete(mapped);
        }
        if (!event.ctrlKey) next.delete('⌃');
        if (!event.altKey) next.delete('⌥');
        if (!event.metaKey) next.delete('⌘');
        if (!event.shiftKey) next.delete('⇧');
        return next;
      });
    };

    const handleBlur = () => {
      setHeldKeys(new Set());
      setFlashKeys(new Set());
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.clearTimeout(flashTimer);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  const actionKeys = useMemo<ActionKeySpec[]>(() => {
    const keys = contextKeys.length > 0 ? contextKeys : highlightKeys;
    const isEmacs = keys.some((k) => ['A', 'E', 'P', 'N', 'B', 'F', 'D', 'K'].includes(k)) && keys.includes('⌃');
    if (isEmacs) {
      return [
        { id: 'A', symbol: 'A' },
        { id: 'E', symbol: 'E' },
        { id: 'P', symbol: 'P' },
        { id: 'N', symbol: 'N' },
        { id: 'B', symbol: 'B' },
        { id: 'F', symbol: 'F' },
        { id: 'D', symbol: 'D' },
        { id: 'K', symbol: 'K' },
      ];
    }

    const isClipboard = keys.some((k) => ['A', 'C', 'X', 'V'].includes(k));
    if (isClipboard) {
      return [
        { id: 'A', symbol: 'A' },
        { id: 'C', symbol: 'C' },
        { id: 'X', symbol: 'X' },
        { id: 'V', symbol: 'V' },
        { id: 'Z', symbol: 'Z' },
        { id: '⌫', symbol: '⌫', sublabel: 'delete', wide: true },
      ];
    }

    if (keys.includes('Fn')) {
      return [
        { id: 'Fn', symbol: 'Fn', sublabel: 'globe' },
        { id: '⌫', symbol: '⌫', sublabel: 'delete', wide: true },
      ];
    }

    return [
      { id: 'Z', symbol: 'Z' },
      { id: 'Space', symbol: 'Space', wide: true },
      { id: '⌫', symbol: '⌫', sublabel: 'delete', wide: true },
    ];
  }, [contextKeys, highlightKeys]);

  const isPressed = (symbol: string) => heldKeys.has(symbol) || flashKeys.has(symbol);
  const isHinted = (symbol: string) => highlightKeys.includes(symbol);

  return (
    <div className="keycap-hud" aria-label="Live keyboard visualizer">
      <div className="keycap-cluster">
        <Keycap
          symbol="⌃"
          sublabel="control"
          active={isPressed('⌃')}
          hinted={isHinted('⌃')}
          feedbackState={feedbackState}
        />
        <Keycap
          symbol="⌥"
          sublabel="option"
          active={isPressed('⌥')}
          hinted={isHinted('⌥')}
          feedbackState={feedbackState}
        />
        <Keycap
          symbol="⌘"
          sublabel="command"
          active={isPressed('⌘')}
          hinted={isHinted('⌘')}
          feedbackState={feedbackState}
          wide
        />
        <Keycap
          symbol="⇧"
          sublabel="shift"
          active={isPressed('⇧')}
          hinted={isHinted('⇧')}
          feedbackState={feedbackState}
          wide
        />
      </div>

      <div className="keycap-divider" aria-hidden="true" />

      <div className="keycap-cluster">
        {actionKeys.map((spec) => (
          <Keycap
            key={spec.id}
            symbol={spec.symbol}
            sublabel={spec.sublabel}
            active={isPressed(spec.id)}
            hinted={isHinted(spec.id)}
            feedbackState={feedbackState}
            wide={spec.wide}
          />
        ))}
      </div>

      <div className="keycap-divider" aria-hidden="true" />

      <div className="arrow-cluster">
        <div className="arrow-top-row">
          <Keycap
            symbol="↑"
            active={isPressed('↑')}
            hinted={isHinted('↑')}
            feedbackState={feedbackState}
            compact
          />
        </div>
        <div className="arrow-bottom-row">
          <Keycap
            symbol="←"
            active={isPressed('←')}
            hinted={isHinted('←')}
            feedbackState={feedbackState}
            compact
          />
          <Keycap
            symbol="↓"
            active={isPressed('↓')}
            hinted={isHinted('↓')}
            feedbackState={feedbackState}
            compact
          />
          <Keycap
            symbol="→"
            active={isPressed('→')}
            hinted={isHinted('→')}
            feedbackState={feedbackState}
            compact
          />
        </div>
      </div>
    </div>
  );
}
