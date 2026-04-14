import type { Board, CellState, Difficulty } from '../types/grid';
import { solve, countSolutions } from './solver';

// Clues to remove per difficulty
const REMOVE_COUNT: Record<Difficulty, [number, number]> = {
  easy:   [36, 42],
  medium: [43, 50],
  hard:   [51, 56],
  expert: [57, 62],
};

export function generatePuzzle(difficulty: Difficulty): Board {
  // 1. Generate a complete solution
  const empty = Array.from({ length: 9 }, () => Array(9).fill(0));
  const solution = solve(empty)!;

  // 2. Remove cells to create puzzle
  const puzzle = solution.map(r => [...r]);
  const [minRemove, maxRemove] = REMOVE_COUNT[difficulty];
  const target = minRemove + Math.floor(Math.random() * (maxRemove - minRemove + 1));

  const positions: [number, number][] = [];
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      positions.push([r, c]);

  // Shuffle positions for random removal
  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }

  let removed = 0;
  for (const [r, c] of positions) {
    if (removed >= target) break;
    const backup = puzzle[r][c];
    puzzle[r][c] = 0;
    if (countSolutions(puzzle) === 1) {
      removed++;
    } else {
      puzzle[r][c] = backup; // restore — removing would create multiple solutions
    }
  }

  // 3. Build Board
  const board: Board = [];
  for (let r = 0; r < 9; r++) {
    const row: CellState[] = [];
    for (let c = 0; c < 9; c++) {
      row.push({
        row: r,
        col: c,
        value: puzzle[r][c] === 0 ? null : puzzle[r][c],
        solution: solution[r][c],
        isGiven: puzzle[r][c] !== 0,
        notes: [],
        fogLevel: 0,
        decayLevel: 0,
        isLocked: false,
      });
    }
    board.push(row);
  }
  return board;
}
