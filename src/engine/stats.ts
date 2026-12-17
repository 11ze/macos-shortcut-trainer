import type { ShortcutId } from './types';

export interface ShortcutStat {
  successes: number;
  mistakes: number;
  totalMs: number;
}

export type ShortcutStatsMap = Partial<Record<ShortcutId, ShortcutStat>>;

export function recordShortcutResult(
  stats: ShortcutStatsMap,
  shortcutId: ShortcutId,
  result: { success: boolean; elapsedMs: number },
): ShortcutStatsMap {
  const prev = stats[shortcutId] ?? { successes: 0, mistakes: 0, totalMs: 0 };
  return {
    ...stats,
    [shortcutId]: {
      successes: prev.successes + (result.success ? 1 : 0),
      mistakes: prev.mistakes + (result.success ? 0 : 1),
      totalMs: prev.totalMs + (result.success ? Math.max(0, result.elapsedMs) : 0),
    },
  };
}

export function getShortcutAccuracy(stat: ShortcutStat | undefined): number | null {
  if (!stat) return null;
  const total = stat.successes + stat.mistakes;
  if (total === 0) return null;
  return stat.successes / total;
}

export function getShortcutAvgMs(stat: ShortcutStat | undefined): number {
  if (!stat || stat.successes === 0) return 0;
  return Math.round(stat.totalMs / stat.successes);
}

export function getWeakestShortcuts(
  stats: ShortcutStatsMap,
  candidateIds: ShortcutId[],
  limit: number = 5,
): ShortcutId[] {
  const practiced = candidateIds
    .map((id) => ({ id, stat: stats[id] }))
    .filter((entry): entry is { id: ShortcutId; stat: ShortcutStat } => {
      return Boolean(entry.stat && entry.stat.successes + entry.stat.mistakes > 0);
    });

  // Sort by lowest accuracy first, then slowest average time
  practiced.sort((a, b) => {
    const accA = a.stat.successes / (a.stat.successes + a.stat.mistakes);
    const accB = b.stat.successes / (b.stat.successes + b.stat.mistakes);
    if (accA !== accB) return accA - accB;
    const avgA = getShortcutAvgMs(a.stat);
    const avgB = getShortcutAvgMs(b.stat);
    return avgB - avgA;
  });

  return practiced.slice(0, limit).map((item) => item.id);
}
