import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Eye,
  EyeOff,
  Infinity as InfinityIcon,
  RotateCcw,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CheatSheetDrawer } from './components/CheatSheetDrawer';
import { KeycapHud } from './components/KeycapHud';
import { ShortcutEditor } from './components/ShortcutEditor';
import { SystemExtrasView } from './components/SystemExtrasView';
import {
  ALL_SHORTCUT_CATALOG,
  CORE_CHECKLIST,
  CORE_SHORTCUT_CATALOG,
  STAGES,
  generateDrillChallenge,
} from './engine/challenges';
import { getWeakestShortcuts, recordShortcutResult } from './engine/stats';
import type { ShortcutStatsMap } from './engine/stats';
import type { Challenge, ShortcutCategory, ShortcutId, StageId } from './engine/types';
import { playTone } from './utils/sound';

type AppMode = 'guided' | 'drill' | 'extras';
type DrillGoal = 'infinite' | 10 | 20;
type DrillFilter = 'all' | ShortcutCategory;

const STORAGE_KEY = 'keycraft_state_v2';

interface PersistedState {
  mastered: ShortcutId[];
  completedStages: StageId[];
  stats: ShortcutStatsMap;
  extras: { inputSwitch: boolean; textReplace: boolean };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        mastered: [],
        completedStages: [],
        stats: {},
        extras: { inputSwitch: false, textReplace: false },
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      mastered: parsed.mastered ?? [],
      completedStages: parsed.completedStages ?? [],
      stats: parsed.stats ?? {},
      extras: parsed.extras ?? { inputSwitch: false, textReplace: false },
    };
  } catch {
    return {
      mastered: [],
      completedStages: [],
      stats: {},
      extras: { inputSwitch: false, textReplace: false },
    };
  }
}

function saveState(state: PersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

function formatDuration(ms: number): string {
  if (ms <= 0) return '—';
  return `${(ms / 1000).toFixed(1)}s`;
}

const DRILL_FILTER_TABS: Array<{ id: DrillFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'core8', label: 'Core 8' },
  { id: 'move', label: 'Move' },
  { id: 'select', label: 'Select' },
  { id: 'delete', label: 'Delete' },
  { id: 'edit', label: 'Edit' },
  { id: 'emacs', label: 'Emacs ⌃' },
];

export function App() {
  const initialPersisted = useMemo(() => loadState(), []);

  const [mode, setMode] = useState<AppMode>('guided');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Persisted progress
  const [mastered, setMastered] = useState<Set<ShortcutId>>(
    () => new Set(initialPersisted.mastered),
  );
  const [completedStages, setCompletedStages] = useState<Set<StageId>>(
    () => new Set(initialPersisted.completedStages),
  );
  const [stats, setStats] = useState<ShortcutStatsMap>(() => initialPersisted.stats);
  const [checkedExtras, setCheckedExtras] = useState(initialPersisted.extras);

  useEffect(() => {
    saveState({
      mastered: Array.from(mastered),
      completedStages: Array.from(completedStages),
      stats,
      extras: checkedExtras,
    });
  }, [mastered, completedStages, stats, checkedExtras]);

  // Guided mode state
  const [stageId, setStageId] = useState<StageId>(1);
  const [guidedIndex, setGuidedIndex] = useState(0);
  const [guidedDone, setGuidedDone] = useState(false);
  const [guidedShowHint, setGuidedShowHint] = useState(true);

  // Drill mode state
  const [drillFilter, setDrillFilter] = useState<DrillFilter>('core8');
  const [selectedDrillIds, setSelectedDrillIds] = useState<ShortcutId[]>([
    'opt-left',
    'opt-right',
    'cmd-left',
    'cmd-right',
    'opt-delete',
  ]);
  const [drillGoal, setDrillGoal] = useState<DrillGoal>('infinite');
  const [drillShowHint, setDrillShowHint] = useState(true);
  const [drillChallenge, setDrillChallenge] = useState<Challenge>(() =>
    generateDrillChallenge(
      ['opt-left', 'opt-right', 'cmd-left', 'cmd-right', 'opt-delete'],
      Math.random,
      true,
    ),
  );
  const [drillStats, setDrillStats] = useState({
    completed: 0,
    streak: 0,
    mistakes: 0,
    totalMs: 0,
  });
  const [drillFinished, setDrillFinished] = useState(false);

  // Shared active challenge UI state (scoped by mode + challenge id + reset signal)
  const [resetSignal, setResetSignal] = useState(0);
  const [feedback, setFeedback] = useState<{
    scope: string;
    state: 'idle' | 'success' | 'warning';
    message: string;
  }>({
    scope: '',
    state: 'idle',
    message: 'Press the shortcut directly inside the editor · Esc to reset',
  });
  const [revealedScope, setRevealedScope] = useState<string>('');

  const challengeStartRef = useRef<number>(0);
  const advanceTimerRef = useRef<number | undefined>(undefined);
  const warningTimerRef = useRef<number | undefined>(undefined);

  const currentStage = useMemo(
    () => STAGES.find((s) => s.id === stageId) ?? STAGES[0],
    [stageId],
  );

  const activeChallenge: Challenge =
    mode === 'guided'
      ? currentStage.challenges[Math.min(guidedIndex, currentStage.challenges.length - 1)]
      : drillChallenge;

  const activeScope = `${mode}:${stageId}:${activeChallenge.id}:${resetSignal}`;
  const feedbackState = feedback.scope === activeScope ? feedback.state : 'idle';
  const statusMessage =
    feedback.scope === activeScope
      ? feedback.message
      : 'Press the shortcut directly inside the editor · Esc to reset';
  const hintRevealed = revealedScope === activeScope;

  const clearTimers = useCallback(() => {
    window.clearTimeout(advanceTimerRef.current);
    window.clearTimeout(warningTimerRef.current);
  }, []);

  useEffect(() => {
    challengeStartRef.current = Date.now();
    return () => clearTimers();
  }, [activeScope, clearTimers]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !drawerOpen && mode !== 'extras') {
        event.preventDefault();
        clearTimers();
        setResetSignal((n) => n + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [clearTimers, drawerOpen, mode]);

  const showHintKeys = useMemo(() => {
    if (mode === 'drill') return drillShowHint || hintRevealed;
    return guidedShowHint || hintRevealed;
  }, [mode, drillShowHint, guidedShowHint, hintRevealed]);

  const masteredChecklistCount = useMemo(
    () =>
      CORE_CHECKLIST.filter((item) => item.shortcutIds.some((id) => mastered.has(id))).length,
    [mastered],
  );

  const allDrillableIds = useMemo(
    () => ALL_SHORTCUT_CATALOG.map((item) => item.id),
    [],
  );

  const weakestIds = useMemo(
    () => getWeakestShortcuts(stats, allDrillableIds, 5),
    [stats, allDrillableIds],
  );

  const visibleDrillCatalog = useMemo(() => {
    if (drillFilter === 'all') return ALL_SHORTCUT_CATALOG;
    return ALL_SHORTCUT_CATALOG.filter((item) => item.category === drillFilter);
  }, [drillFilter]);

  const selectStage = (nextStageId: StageId) => {
    clearTimers();
    setStageId(nextStageId);
    setGuidedIndex(0);
    setGuidedDone(false);
    setResetSignal((n) => n + 1);
  };

  const handleComplete = useCallback(() => {
    const elapsedMs = Math.max(120, Date.now() - challengeStartRef.current);
    setMastered((prev) => {
      if (prev.has(activeChallenge.shortcutId)) return prev;
      const next = new Set(prev);
      next.add(activeChallenge.shortcutId);
      return next;
    });
    setStats((prev) =>
      recordShortcutResult(prev, activeChallenge.shortcutId, {
        success: true,
        elapsedMs,
      }),
    );

    setFeedback({
      scope: activeScope,
      state: 'success',
      message: `Done · ${activeChallenge.keys.join(' + ')} (${formatDuration(elapsedMs)})`,
    });
    if (soundEnabled) playTone('success');

    if (mode === 'guided') {
      advanceTimerRef.current = window.setTimeout(() => {
        if (guidedIndex + 1 < currentStage.challenges.length) {
          setGuidedIndex((i) => i + 1);
        } else {
          setCompletedStages((prev) => new Set(prev).add(currentStage.id));
          setGuidedDone(true);
        }
      }, 380);
      return;
    }

    const nextCompleted = drillStats.completed + 1;
    setDrillStats((prev) => ({
      completed: prev.completed + 1,
      streak: prev.streak + 1,
      mistakes: prev.mistakes,
      totalMs: prev.totalMs + elapsedMs,
    }));

    if (drillGoal !== 'infinite' && nextCompleted >= drillGoal) {
      advanceTimerRef.current = window.setTimeout(() => {
        setDrillFinished(true);
      }, 320);
      return;
    }

    advanceTimerRef.current = window.setTimeout(() => {
      setDrillChallenge(generateDrillChallenge(selectedDrillIds, Math.random, drillShowHint));
    }, 260);
  }, [
    activeChallenge,
    activeScope,
    currentStage.challenges.length,
    currentStage.id,
    drillGoal,
    drillShowHint,
    drillStats.completed,
    guidedIndex,
    mode,
    selectedDrillIds,
    soundEnabled,
  ]);

  const showWarning = useCallback(
    (message: string, countMistake: boolean) => {
      const scopeAtWarning = activeScope;
      setFeedback({ scope: scopeAtWarning, state: 'warning', message });
      if (soundEnabled) playTone('warning');

      if (countMistake) {
        setStats((prev) =>
          recordShortcutResult(prev, activeChallenge.shortcutId, {
            success: false,
            elapsedMs: 0,
          }),
        );
        if (mode === 'drill') {
          setDrillStats((prev) => ({
            ...prev,
            streak: 0,
            mistakes: prev.mistakes + 1,
          }));
        }
      }

      window.clearTimeout(warningTimerRef.current);
      warningTimerRef.current = window.setTimeout(() => {
        setFeedback((prev) =>
          prev.scope === scopeAtWarning ? { ...prev, state: 'idle' } : prev,
        );
      }, 1500);
    },
    [activeChallenge.shortcutId, activeScope, mode, soundEnabled],
  );

  const toggleDrillShortcut = (id: ShortcutId) => {
    setSelectedDrillIds((prev) => {
      const exists = prev.includes(id);
      if (exists && prev.length === 1) return prev;
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      setDrillFinished(false);
      setDrillChallenge(generateDrillChallenge(next, Math.random, drillShowHint));
      return next;
    });
  };

  const applyDrillPreset = (ids: ShortcutId[], filter?: DrillFilter) => {
    if (ids.length === 0) return;
    clearTimers();
    setMode('drill');
    if (filter) setDrillFilter(filter);
    setSelectedDrillIds(ids);
    setDrillFinished(false);
    setDrillStats({ completed: 0, streak: 0, mistakes: 0, totalMs: 0 });
    setDrillChallenge(generateDrillChallenge(ids, Math.random, drillShowHint));
  };

  const handleResetProgress = () => {
    setMastered(new Set());
    setCompletedStages(new Set());
    setStats({});
    setCheckedExtras({ inputSwitch: false, textReplace: false });
    setDrillStats({ completed: 0, streak: 0, mistakes: 0, totalMs: 0 });
    setGuidedIndex(0);
    setGuidedDone(false);
    setStageId(1);
    setResetSignal((n) => n + 1);
  };

  const accuracyPct = useMemo(() => {
    const attempts = drillStats.completed + drillStats.mistakes;
    if (attempts === 0) return '—';
    return `${Math.round((drillStats.completed / attempts) * 100)}%`;
  }, [drillStats.completed, drillStats.mistakes]);

  const avgMs =
    drillStats.completed > 0 ? Math.round(drillStats.totalMs / drillStats.completed) : 0;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <img
            src={`${import.meta.env.BASE_URL}favicon.svg`}
            alt=""
            className="brand-icon"
            width={34}
            height={34}
            aria-hidden="true"
          />
          <div className="brand-copy">
            <span className="brand-name">Keycraft</span>
            <span className="brand-tag">macOS Text Shortcut Trainer</span>
          </div>
        </div>

        <nav className="segmented-control" aria-label="Practice mode">
          <button
            type="button"
            className={`segment-btn ${mode === 'guided' ? 'is-active' : ''}`}
            onClick={() => {
              setMode('guided');
              setGuidedDone(false);
            }}
          >
            Guided
          </button>
          <button
            type="button"
            className={`segment-btn ${mode === 'drill' ? 'is-active' : ''}`}
            onClick={() => {
              setMode('drill');
              setDrillFinished(false);
            }}
          >
            Repeat Drill
          </button>
          <button
            type="button"
            className={`segment-btn ${mode === 'extras' ? 'is-active' : ''}`}
            onClick={() => setMode('extras')}
          >
            System Extras
          </button>
        </nav>

        <div className="topbar-actions">
          <button
            type="button"
            className="ghost-btn"
            onClick={() => setSoundEnabled((v) => !v)}
            aria-label={soundEnabled ? 'Mute feedback sounds' : 'Enable feedback sounds'}
            title={soundEnabled ? 'Sound on' : 'Sound off'}
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
          <button
            type="button"
            className="reference-btn"
            onClick={() => setDrawerOpen(true)}
          >
            <BookOpen size={14} />
            <span>Reference</span>
            <span className="reference-count">
              {masteredChecklistCount}/{CORE_CHECKLIST.length}
            </span>
          </button>
        </div>
      </header>

      <main className="stage-container">
        {mode === 'extras' ? (
          <SystemExtrasView
            checkedExtras={checkedExtras}
            onToggleExtra={(key) =>
              setCheckedExtras((prev) => ({ ...prev, [key]: !prev[key] }))
            }
          />
        ) : (
          <>
            {mode === 'guided' && (
              <section className="stage-switcher" aria-label="Progressive stages">
                {STAGES.map((stage) => {
                  const isActive = stage.id === stageId;
                  const isDone = completedStages.has(stage.id);
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      className={`stage-tab ${isActive ? 'is-active' : ''} ${
                        isDone ? 'is-done' : ''
                      }`}
                      onClick={() => selectStage(stage.id)}
                    >
                      <span className="stage-tab-title">
                        {isDone && <Check size={12} strokeWidth={2.8} />}
                        {stage.shortName}
                      </span>
                      <span className="stage-tab-count">{stage.challenges.length} drills</span>
                    </button>
                  );
                })}
              </section>
            )}

            {mode === 'guided' && !guidedDone && (
              <section className="progress-strip" aria-label="Current stage progress">
                <div className="progress-meta">
                  <span className="progress-label">
                    {currentStage.name} · Step {guidedIndex + 1} of{' '}
                    {currentStage.challenges.length}
                  </span>
                  <button
                    type="button"
                    className={`toggle-pill ${guidedShowHint ? 'is-on' : ''}`}
                    onClick={() => setGuidedShowHint((v) => !v)}
                  >
                    {guidedShowHint ? <Eye size={13} /> : <EyeOff size={13} />}
                    <span>{guidedShowHint ? 'Hints on' : 'Blind'}</span>
                  </button>
                </div>
                <div
                  className="step-dots"
                  style={{
                    gridTemplateColumns: `repeat(${currentStage.challenges.length}, 1fr)`,
                  }}
                >
                  {currentStage.challenges.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`step-dot ${idx === guidedIndex ? 'is-current' : ''} ${
                        idx < guidedIndex ? 'is-done' : ''
                      }`}
                      onClick={() => {
                        clearTimers();
                        setGuidedIndex(idx);
                        setResetSignal((n) => n + 1);
                      }}
                      aria-label={`Jump to step ${idx + 1}: ${item.title}`}
                      title={`${idx + 1}. ${item.title}`}
                    />
                  ))}
                </div>
              </section>
            )}

            {mode === 'drill' && (
              <section className="drill-control-card" aria-label="Repeat drill controls">
                <div className="drill-row">
                  <div className="drill-presets">
                    <span className="drill-section-label">Presets</span>
                    <button
                      type="button"
                      className="preset-pill"
                      onClick={() =>
                        applyDrillPreset(
                          CORE_SHORTCUT_CATALOG.map((item) => item.id),
                          'core8',
                        )
                      }
                    >
                      Core 8
                    </button>
                    <button
                      type="button"
                      className={`preset-pill ${weakestIds.length > 0 ? 'preset-pill--accent' : ''}`}
                      disabled={weakestIds.length === 0}
                      title={
                        weakestIds.length > 0
                          ? 'Practice your slowest or most-missed shortcuts'
                          : 'Complete a few drills first to detect weak spots'
                      }
                      onClick={() => applyDrillPreset(weakestIds, 'all')}
                    >
                      Weakest{weakestIds.length > 0 ? ` (${weakestIds.length})` : ''}
                    </button>
                    <button
                      type="button"
                      className="preset-pill"
                      onClick={() =>
                        applyDrillPreset(
                          ALL_SHORTCUT_CATALOG.filter((i) => i.stageId === 2).map((i) => i.id),
                          'all',
                        )
                      }
                    >
                      Stage 2
                    </button>
                    <button
                      type="button"
                      className="preset-pill"
                      onClick={() =>
                        applyDrillPreset(
                          [
                            ...ALL_SHORTCUT_CATALOG.filter((i) => i.category === 'emacs').map(
                              (i) => i.id,
                            ),
                            'ctrl-k',
                          ],
                          'emacs',
                        )
                      }
                    >
                      Emacs ⌃
                    </button>
                  </div>

                  <div className="drill-options">
                    <div className="goal-switcher" role="group" aria-label="Target repetitions">
                      {(['infinite', 10, 20] as DrillGoal[]).map((option) => (
                        <button
                          key={String(option)}
                          type="button"
                          className={`goal-btn ${drillGoal === option ? 'is-active' : ''}`}
                          onClick={() => {
                            setDrillGoal(option);
                            setDrillFinished(false);
                          }}
                        >
                          {option === 'infinite' ? <InfinityIcon size={13} /> : option}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      className={`toggle-pill ${drillShowHint ? 'is-on' : ''}`}
                      onClick={() => setDrillShowHint((v) => !v)}
                    >
                      {drillShowHint ? <Eye size={13} /> : <EyeOff size={13} />}
                      <span>{drillShowHint ? 'Hints on' : 'Blind'}</span>
                    </button>
                  </div>
                </div>

                <div className="drill-filter-row">
                  <div className="filter-tabs" role="tablist" aria-label="Filter shortcut category">
                    {DRILL_FILTER_TABS.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={drillFilter === tab.id}
                        className={`filter-tab ${drillFilter === tab.id ? 'is-active' : ''}`}
                        onClick={() => setDrillFilter(tab.id)}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                  <span className="drill-tip">
                    {selectedDrillIds.length} active · Double-click a key to solo
                  </span>
                </div>

                <div className="shortcut-chip-grid">
                  {visibleDrillCatalog.map((item) => {
                    const active = selectedDrillIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`shortcut-chip ${active ? 'is-selected' : ''}`}
                        onClick={() => toggleDrillShortcut(item.id)}
                        onDoubleClick={() => applyDrillPreset([item.id])}
                        title={`${item.description} (double-click to solo)`}
                      >
                        {item.keys.join(' ')}
                      </button>
                    );
                  })}
                </div>

                <div className="telemetry-bar">
                  <div className="telemetry-item">
                    <span className="telemetry-label">Reps</span>
                    <span className="telemetry-value">
                      {drillStats.completed}
                      {drillGoal !== 'infinite' ? ` / ${drillGoal}` : ''}
                    </span>
                  </div>
                  <div className="telemetry-item">
                    <span className="telemetry-label">Streak</span>
                    <span className="telemetry-value">{drillStats.streak}</span>
                  </div>
                  <div className="telemetry-item">
                    <span className="telemetry-label">Avg time</span>
                    <span className="telemetry-value">{formatDuration(avgMs)}</span>
                  </div>
                  <div className="telemetry-item">
                    <span className="telemetry-label">Accuracy</span>
                    <span className="telemetry-value">{accuracyPct}</span>
                  </div>
                </div>
              </section>
            )}

            {mode === 'guided' && guidedDone ? (
              <section className="summary-card">
                <div className="summary-badge">
                  <Sparkles size={16} />
                  {currentStage.name} Complete
                </div>
                <h1 className="summary-title">
                  {stageId < 4
                    ? `Ready for Stage ${stageId + 1}`
                    : 'All 4 stages completed'}
                </h1>
                <p className="summary-desc">
                  You finished all {currentStage.challenges.length} drills in {currentStage.name}.
                  Keep advancing or sharpen individual keys in Repeat Drill.
                </p>
                <div className="summary-actions">
                  {stageId < 4 && (
                    <button
                      type="button"
                      className="primary-btn"
                      onClick={() => selectStage((stageId + 1) as StageId)}
                    >
                      Continue to Stage {stageId + 1}
                      <ArrowRight size={14} />
                    </button>
                  )}
                  <button
                    type="button"
                    className={stageId < 4 ? 'secondary-btn' : 'primary-btn'}
                    onClick={() =>
                      applyDrillPreset(
                        weakestIds.length > 0
                          ? weakestIds
                          : CORE_SHORTCUT_CATALOG.map((item) => item.id),
                        'all',
                      )
                    }
                  >
                    {weakestIds.length > 0 ? 'Drill Weakest Keys' : 'Open Repeat Drill'}
                  </button>
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => selectStage(stageId)}
                  >
                    Replay Stage {stageId}
                  </button>
                </div>
              </section>
            ) : mode === 'drill' && drillFinished ? (
              <section className="summary-card">
                <div className="summary-badge">
                  <Sparkles size={16} />
                  Drill Set Complete
                </div>
                <h1 className="summary-title">{drillStats.completed} reps finished</h1>
                <p className="summary-desc">
                  Average pace {formatDuration(avgMs)} · Accuracy {accuracyPct} · Streak{' '}
                  {drillStats.streak}.
                </p>
                <div className="summary-actions">
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={() => {
                      setDrillStats({ completed: 0, streak: 0, mistakes: 0, totalMs: 0 });
                      setDrillFinished(false);
                      setDrillChallenge(
                        generateDrillChallenge(selectedDrillIds, Math.random, drillShowHint),
                      );
                    }}
                  >
                    Run another set
                  </button>
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => {
                      setDrillGoal('infinite');
                      setDrillFinished(false);
                      setDrillChallenge(
                        generateDrillChallenge(selectedDrillIds, Math.random, drillShowHint),
                      );
                    }}
                  >
                    Switch to infinite flow
                  </button>
                </div>
              </section>
            ) : (
              <section className="practice-card">
                <div className="task-header">
                  <div className="task-copy">
                    <h1 className="task-title">{activeChallenge.title}</h1>
                    <p className="task-instruction">{activeChallenge.instruction}</p>
                  </div>

                  <div className="hint-area">
                    {showHintKeys ? (
                      activeChallenge.comboSteps ? (
                        <div className="combo-hint-row" aria-label="Recommended shortcut sequence">
                          {activeChallenge.comboSteps.map((stepKeys, stepIdx) => (
                            <span key={stepIdx} className="combo-step-wrap">
                              <span className="shortcut-badge">
                                {stepKeys.map((key, idx) => (
                                  <span key={`${key}-${idx}`} className="inline-kbd-group">
                                    <kbd className="inline-kbd">{key}</kbd>
                                    {idx < stepKeys.length - 1 && (
                                      <span className="inline-plus">+</span>
                                    )}
                                  </span>
                                ))}
                              </span>
                              {stepIdx < (activeChallenge.comboSteps?.length ?? 0) - 1 && (
                                <span className="combo-arrow">→</span>
                              )}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <div className="shortcut-badge" aria-label="Recommended shortcut">
                          {activeChallenge.keys.map((key, idx) => (
                            <span key={`${key}-${idx}`} className="inline-kbd-group">
                              <kbd className="inline-kbd">{key}</kbd>
                              {idx < activeChallenge.keys.length - 1 && (
                                <span className="inline-plus">+</span>
                              )}
                            </span>
                          ))}
                        </div>
                      )
                    ) : (
                      <button
                        type="button"
                        className="peek-btn"
                        onClick={() => setRevealedScope(activeScope)}
                      >
                        <Eye size={13} />
                        Peek shortcut
                      </button>
                    )}
                  </div>
                </div>

                <ShortcutEditor
                  key={activeScope}
                  challenge={activeChallenge}
                  feedbackState={feedbackState}
                  onComplete={handleComplete}
                  onCheat={(reason) => showWarning(reason, true)}
                  onMouseBlocked={() =>
                    showWarning(
                      'Mouse cursor disabled — navigate using keyboard shortcuts.',
                      false,
                    )
                  }
                />

                <div className="status-row">
                  <p className={`status-text status-text--${feedbackState}`} role="status">
                    {statusMessage}
                  </p>

                  <div className="status-controls">
                    <button
                      type="button"
                      className="text-action-btn"
                      onClick={() => {
                        clearTimers();
                        setResetSignal((n) => n + 1);
                      }}
                    >
                      <RotateCcw size={13} />
                      Reset
                    </button>
                    <button
                      type="button"
                      className="text-action-btn"
                      onClick={() => {
                        if (mode === 'guided') {
                          if (guidedIndex + 1 < currentStage.challenges.length) {
                            setGuidedIndex((i) => i + 1);
                          } else {
                            setGuidedDone(true);
                          }
                        } else {
                          setDrillChallenge(
                            generateDrillChallenge(selectedDrillIds, Math.random, drillShowHint),
                          );
                        }
                      }}
                    >
                      <SkipForward size={13} />
                      Skip
                    </button>
                  </div>
                </div>
              </section>
            )}

            <KeycapHud
              feedbackState={feedbackState}
              highlightKeys={showHintKeys ? activeChallenge.keys : []}
              contextKeys={activeChallenge.keys}
            />
          </>
        )}
      </main>

      <CheatSheetDrawer
        open={drawerOpen}
        masteredShortcuts={mastered}
        stats={stats}
        onClose={() => setDrawerOpen(false)}
        onPracticeShortcuts={(ids) => applyDrillPreset(ids, 'all')}
        onResetProgress={handleResetProgress}
      />
    </div>
  );
}

export default App;
