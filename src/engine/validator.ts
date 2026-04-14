import type { Board, Coord } from '../types/grid';

export type Conflict = {
  type: 'row' | 'col' | 'box';
  coord: Coord;
};

export function validate(board: Board, row: number, col: number, value: number): Conflict[] {
  const conflicts: Conflict[] = [];

  // Check row
  for (let c = 0; c < 9; c++) {
    if (c !== col && board[row][c].value === value) {
      conflicts.push({ type: 'row', coord: [row, c] });
    }
  }

  // Check column
  for (let r = 0; r < 9; r++) {
    if (r !== row && board[r][col].value === value) {
      conflicts.push({ type: 'col', coord: [r, col] });
    }
  }

  // Check 3x3 box
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  for (let r = br; r < br + 3; r++) {
    for (let c = bc; c < bc + 3; c++) {
      if (r !== row && c !== col && board[r][c].value === value) {
        conflicts.push({ type: 'box', coord: [r, c] });
      }
    }
  }

  return conflicts;
}

export function isCorrect(board: Board, row: number, col: number, value: number): boolean {
  return board[row][col].solution === value;
}

export function isBoardComplete(board: Board): boolean {
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (board[r][c].value !== board[r][c].solution) return false;
  return true;
}
