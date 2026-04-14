import type { HistoryEntry } from '../types/game';
import type { Board } from '../types/grid';
import { identifyTechnique, type Technique } from './techniques';

export type GameReport = {
  totalTime: number;
  techniqueDistribution: Record<Technique, number>;
  heatmap: number[][];
  suggestions: string[];
};

/**
 * Generate a post-game analysis report.
 */
export function generateReport(
  board: Board,
  history: HistoryEntry[],
  cellTimes: number[][],
  totalTime: number,
): GameReport {
  const dist: Record<Technique, number> = {
    naked_single: 0,
    hidden_single: 0,
    pointing_pair: 0,
    box_line: 0,
    naked_pair: 0,
    hidden_pair: 0,
    x_wing: 0,
    guess: 0,
  };

  // Rebuild board state step by step to identify techniques
  const simBoard: (number | null)[][] = Array.from({ length: 9 }, (_, r) =>
    Array.from({ length: 9 }, (_, c) => board[r][c].isGiven ? board[r][c].solution : null)
  );

  for (const entry of history) {
    if (entry.type !== 'value' || entry.newValue === null) continue;
    const [r, c] = entry.coord;
    // Build a temporary board for technique identification
    const tempBoard = board.map((row, ri) => row.map((cell, ci) => ({
      ...cell,
      notes: [...cell.notes],
      value: simBoard[ri][ci],
    })));
    const tech = identifyTechnique(tempBoard, r, c, entry.newValue);
    dist[tech]++;
    simBoard[r][c] = entry.newValue;
  }

  const suggestions: string[] = [];

  // Analyze patterns
  const totalMoves = Object.values(dist).reduce((a, b) => a + b, 0);
  if (totalMoves > 0) {
    const guessRate = dist.guess / totalMoves;
    if (guessRate > 0.3) {
      suggestions.push('你有较多的"猜测"填入，试试多用排除法和唯一候选数技巧。');
    }
    if (dist.hidden_single === 0 && totalMoves > 10) {
      suggestions.push('试试学习"隐性唯一数"技巧 — 在行/列/宫中找只有一个位置能放的数字。');
    }
  }

  // Find slow cells
  let maxTime = 0;
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (cellTimes[r][c] > maxTime) maxTime = cellTimes[r][c];

  if (maxTime > 60) {
    suggestions.push('有些格子你花了超过 1 分钟，遇到卡壳时可以先跳过，做其他区域。');
  }

  if (suggestions.length === 0) {
    suggestions.push('表现不错！继续保持，试试更高难度吧。');
  }

  return {
    totalTime,
    techniqueDistribution: dist,
    heatmap: cellTimes,
    suggestions,
  };
}
