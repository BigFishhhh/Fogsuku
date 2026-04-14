import type { HistoryEntry } from '../types/game';
import type { Board } from '../types/grid';

export function applyEntry(board: Board, entry: HistoryEntry): void {
  const [r, c] = entry.coord;
  if (entry.type === 'value') {
    board[r][c].value = entry.newValue;
  }
  board[r][c].notes = [...entry.newNotes];
}

export function revertEntry(board: Board, entry: HistoryEntry): void {
  const [r, c] = entry.coord;
  if (entry.type === 'value') {
    board[r][c].value = entry.prevValue;
  }
  board[r][c].notes = [...entry.prevNotes];
}
