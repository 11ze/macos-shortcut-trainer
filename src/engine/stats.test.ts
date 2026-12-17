import { describe, expect, it } from 'vitest';
import { getWeakestShortcuts, recordShortcutResult } from './stats';
import type { ShortcutStatsMap } from './stats';

describe('shortcut stats and weakest selection', () => {
  it('records successes, mistakes, and cumulative elapsed time per shortcut', () => {
    let stats: ShortcutStatsMap = {};
    stats = recordShortcutResult(stats, 'opt-left', { success: true, elapsedMs: 1200 });
    stats = recordShortcutResult(stats, 'opt-left', { success: false, elapsedMs: 0 });
    stats = recordShortcutResult(stats, 'opt-left', { success: true, elapsedMs: 800 });

    expect(stats['opt-left']).toEqual({
      successes: 2,
      mistakes: 1,
      totalMs: 2000,
    });
  });

  it('ranks shortcuts with lower accuracy and slower response times as weakest', () => {
    const stats: ShortcutStatsMap = {
      'opt-left': { successes: 5, mistakes: 0, totalMs: 3000 }, // 100%, 600ms
      'opt-delete': { successes: 2, mistakes: 3, totalMs: 5000 }, // 40%, 2500ms (weakest!)
      'cmd-left': { successes: 4, mistakes: 0, totalMs: 12000 }, // 100%, 3000ms (slowest among accurate)
    };

    const weakest = getWeakestShortcuts(stats, ['opt-left', 'opt-delete', 'cmd-left'], 2);
    expect(weakest).toEqual(['opt-delete', 'cmd-left']);
  });

  it('returns empty array when no shortcuts have been practiced yet', () => {
    expect(getWeakestShortcuts({}, ['opt-left', 'cmd-left'], 3)).toEqual([]);
  });
});
