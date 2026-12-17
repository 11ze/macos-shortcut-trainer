import { useState } from 'react';
import { Check, Copy, Globe, Sparkles } from 'lucide-react';

interface SystemExtrasViewProps {
  checkedExtras: { inputSwitch: boolean; textReplace: boolean };
  onToggleExtra: (key: 'inputSwitch' | 'textReplace') => void;
}

const REPLACEMENT_EXAMPLES = [
  { trigger: ';email', expansion: 'your.name@example.com' },
  { trigger: ';addr', expansion: 'Your common shipping or office address' },
  { trigger: ';time', expansion: 'Your frequent timestamp or sign-off' },
];

export function SystemExtrasView({
  checkedExtras,
  onToggleExtra,
}: SystemExtrasViewProps) {
  const [inputScratch, setInputScratch] = useState('');
  const [replaceScratch, setReplaceScratch] = useState('');
  const [copiedTrigger, setCopiedTrigger] = useState<string | null>(null);

  const copyTrigger = (text: string) => {
    void navigator.clipboard?.writeText(text);
    setCopiedTrigger(text);
    window.setTimeout(() => setCopiedTrigger(null), 1200);
  };

  return (
    <section className="extras-grid" aria-label="Optional macOS system practice">
      <div className="extras-intro">
        <h1 className="task-title">Optional macOS System Extras</h1>
        <p className="task-instruction">
          These two items depend on your macOS System Settings, so they sit here as self-paced
          practice cards instead of blocking main progression.
        </p>
      </div>

      <article className="extras-card">
        <div className="extras-card-header">
          <div className="extras-title-row">
            <Globe size={16} />
            <h2>Switch Input Source</h2>
          </div>
          <div className="shortcut-badge">
            <kbd className="inline-kbd">⌃</kbd>
            <span className="inline-plus">+</span>
            <kbd className="inline-kbd">Space</kbd>
          </div>
        </div>

        <p className="extras-body">
          macOS intercepts input-source switching at the OS level before browsers receive it.
          Verify or customize your shortcut under{' '}
          <strong>System Settings → Keyboard → Keyboard Shortcuts → Input Sources</strong>.
        </p>

        <textarea
          className="extras-sandbox"
          rows={2}
          value={inputScratch}
          onChange={(e) => setInputScratch(e.target.value)}
          placeholder="Click here, press ⌃ + Space (or Globe 🌐), and try typing in another input source..."
        />

        <div className="extras-card-footer">
          <span className="extras-note">Self-check item · Optional</span>
          <button
            type="button"
            className={`self-check-btn ${checkedExtras.inputSwitch ? 'is-checked' : ''}`}
            onClick={() => onToggleExtra('inputSwitch')}
          >
            <Check size={13} />
            {checkedExtras.inputSwitch ? 'Practiced' : 'Mark as practiced'}
          </button>
        </div>
      </article>

      <article className="extras-card">
        <div className="extras-card-header">
          <div className="extras-title-row">
            <Sparkles size={16} />
            <h2>Text Replacements</h2>
          </div>
          <span className="hint-tier-pill">System Settings → Keyboard</span>
        </div>

        <p className="extras-body">
          Open <strong>System Settings → Keyboard → Text Replacements</strong> and bind short
          prefixes so typing them followed by Space expands automatically across native macOS apps
          and Safari.
        </p>

        <div className="replacement-list">
          {REPLACEMENT_EXAMPLES.map((item) => (
            <div key={item.trigger} className="replacement-row">
              <code className="replacement-trigger">{item.trigger}</code>
              <span className="replacement-arrow">→</span>
              <span className="replacement-desc">{item.expansion}</span>
              <button
                type="button"
                className="text-action-btn"
                onClick={() => copyTrigger(item.trigger)}
              >
                <Copy size={12} />
                {copiedTrigger === item.trigger ? 'Copied' : 'Copy'}
              </button>
            </div>
          ))}
        </div>

        <textarea
          className="extras-sandbox"
          rows={2}
          spellCheck
          autoCorrect="on"
          value={replaceScratch}
          onChange={(e) => setReplaceScratch(e.target.value)}
          placeholder="Try typing ;email + Space here (in Chrome, enable Right-click → Substitutions → Text Replacement)..."
        />

        <div className="extras-card-footer">
          <span className="extras-note">Works automatically in Safari &amp; macOS Notes</span>
          <button
            type="button"
            className={`self-check-btn ${checkedExtras.textReplace ? 'is-checked' : ''}`}
            onClick={() => onToggleExtra('textReplace')}
          >
            <Check size={13} />
            {checkedExtras.textReplace ? 'Configured & tested' : 'Mark as practiced'}
          </button>
        </div>
      </article>
    </section>
  );
}
