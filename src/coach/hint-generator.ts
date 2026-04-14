import type { Board } from '../types/grid';
import { findNextMove, getCandidates } from './techniques';

export type HintLevel = 1 | 2 | 3;

export type Hint = {
  level: HintLevel;
  row: number;
  col: number;
  message: string;
};

// Track hint requests per cell to escalate levels
const hintHistory = new Map<string, number>();

function cellKey(r: number, c: number) { return `${r},${c}`; }

export function resetHintHistory() {
  hintHistory.clear();
}

/**
 * Generate a progressive hint. Each subsequent request for the same cell
 * escalates from direction → area → technique.
 */
export function generateHint(board: Board): Hint | null {
  const move = findNextMove(board);
  if (!move) return null;

  const { row, col, value, technique, explanation } = move;
  const key = cellKey(row, col);
  const prevLevel = hintHistory.get(key) || 0;
  const level = Math.min(prevLevel + 1, 3) as HintLevel;
  hintHistory.set(key, level);

  const cands = getCandidates(board, row, col);

  switch (level) {
    case 1:
      return {
        level: 1,
        row, col,
        message: `试试看第 ${row + 1} 行，有个格子可以确定。`,
      };
    case 2:
      return {
        level: 2,
        row, col,
        message: `看看 R${row+1}C${col+1}，想想这一行和这一宫里还缺什么数字。`,
      };
    case 3:
      return {
        level: 3,
        row, col,
        message: explanation,
      };
  }
}
