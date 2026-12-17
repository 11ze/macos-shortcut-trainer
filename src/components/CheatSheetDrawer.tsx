import { Check, Play, RotateCcw, X } from 'lucide-react';
import { ALL_SHORTCUT_CATALOG, CORE_CHECKLIST } from '../engine/challenges';
import { getShortcutAvgMs } from '../engine/stats';
import type { ShortcutStatsMap } from '../engine/stats';
import type { ShortcutCategory, ShortcutId } from '../engine/types';

interface CheatSheetDrawerProps {
  open: boolean;
  masteredShortcuts: Set<ShortcutId>;
  stats: ShortcutStatsMap;
  onClose: () => void;
  onPracticeShortcuts: (ids: ShortcutId[]) => void;
  onResetProgress: () => void;
}

const REFERENCE_SECTIONS: Array<{ title: string; categories: ShortcutCategory[] }> = [
  { title: 'Cursor Movement & Selection', categories: ['move', 'select'] },
  { title: 'Fast Delete', categories: ['delete'] },
  { title: 'Clipboard, Undo & Redo', categories: ['edit'] },
  { title: 'Advanced Emacs Control', categories: ['emacs'] },
];

export function CheatSheetDrawer({
  open,
  masteredShortcuts,
  stats,
  onClose,
  onPracticeShortcuts,
  onResetProgress,
}: CheatSheetDrawerProps) {
  if (!open) return null;

  const masteredCount = CORE_CHECKLIST.filter((item) =>
    item.shortcutIds.some((id) => masteredShortcuts.has(id)),
  ).length;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="drawer-panel"
        role="dialog"
        aria-label="Shortcut Reference and Progress"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="drawer-header">
          <div>
            <h2 className="drawer-title">Shortcut Reference</h2>
            <p className="drawer-subtitle">
              Core 8 checklist: {masteredCount} / {CORE_CHECKLIST.length} practiced
            </p>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close reference"
          >
            <X size={16} />
          </button>
        </div>

        <div className="drawer-progress-track">
          <div
            className="drawer-progress-fill"
            style={{ width: `${(masteredCount / CORE_CHECKLIST.length) * 100}%` }}
          />
        </div>

        <div className="drawer-section-heading">Recommended Core 8</div>
        <ul className="checklist-list">
          {CORE_CHECKLIST.map((item) => {
            const done = item.shortcutIds.some((id) => masteredShortcuts.has(id));
            return (
              <li key={item.groupId} className={`checklist-item ${done ? 'is-done' : ''}`}>
                <div className="checklist-status" aria-hidden="true">
                  {done && <Check size={12} strokeWidth={2.8} />}
                </div>
                <div className="checklist-body">
                  <div className="checklist-keys">{item.keysLabel}</div>
                  <div className="checklist-desc">{item.description}</div>
                </div>
                <button
                  type="button"
                  className="drill-link-btn"
                  onClick={() => {
                    onPracticeShortcuts(item.shortcutIds);
                    onClose();
                  }}
                >
                  <Play size={11} />
                  Drill
                </button>
              </li>
            );
          })}
        </ul>

        {REFERENCE_SECTIONS.map((section) => {
          const items = ALL_SHORTCUT_CATALOG.filter((s) =>
            section.categories.includes(s.category),
          );
          return (
            <div key={section.title} className="drawer-ref-group">
              <div className="drawer-section-heading">{section.title}</div>
              <ul className="checklist-list">
                {items.map((item) => {
                  const stat = stats[item.id];
                  const avgMs = getShortcutAvgMs(stat);
                  const done = masteredShortcuts.has(item.id);
                  return (
                    <li key={item.id} className={`checklist-item ${done ? 'is-done' : ''}`}>
                      <div className="checklist-status" aria-hidden="true">
                        {done && <Check size={12} strokeWidth={2.8} />}
                      </div>
                      <div className="checklist-body">
                        <div className="checklist-keys">{item.keys.join(' + ')}</div>
                        <div className="checklist-desc">
                          {item.description}
                          {stat && stat.successes > 0 && (
                            <span className="drawer-stat-meta">
                              {' '}
                              · {stat.successes}× ({(avgMs / 1000).toFixed(1)}s)
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="drill-link-btn"
                        onClick={() => {
                          onPracticeShortcuts([item.id]);
                          onClose();
                        }}
                      >
                        <Play size={11} />
                        Drill
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}

        <div className="drawer-footer">
          <button
            type="button"
            className="reset-progress-btn"
            onClick={() => {
              onResetProgress();
            }}
          >
            <RotateCcw size={13} />
            Reset saved progress
          </button>
        </div>
      </aside>
    </div>
  );
}
