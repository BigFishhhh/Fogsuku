import type { Board, Difficulty } from '../types/grid';

// Decay speed: seconds per cell before fully decayed
const DECAY_SPEED: Record<Difficulty, number> = {
  easy: 120,
  medium: 90,
  hard: 60,
  expert: 45,
};

export function getDecaySpeed(difficulty: Difficulty): number {
  return DECAY_SPEED[difficulty];
}

/**
 * Update decay levels for all given (hint) cells.
 * Called every second. Returns true if any cell changed.
 */
export function tickDecay(board: Board, difficulty: Difficulty, elapsed: number): boolean {
  const speed = DECAY_SPEED[difficulty];
  let changed = false;

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = board[r][c];
      if (!cell.isGiven || cell.isLocked) continue;

      const newLevel = Math.min(1, elapsed / speed);
      if (Math.abs(cell.decayLevel - newLevel) > 0.001) {
        cell.decayLevel = newLevel;
        changed = true;
      }
    }
  }

  return changed;
}

/**
 * Lock a cell to prevent decay. Returns false if no locks remaining.
 */
export function lockCell(board: Board, row: number, col: number, usedLocks: number, maxLocks: number): boolean {
  if (usedLocks >= maxLocks) return false;
  const cell = board[row][col];
  if (!cell.isGiven || cell.isLocked) return false;
  cell.isLocked = true;
  cell.decayLevel = 0;
  return true;
}
