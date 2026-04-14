import type { Board } from '../types/grid';

/**
 * Initialize fog: all cells fogged, then reveal around given cells.
 */
export function initFog(board: Board): void {
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      board[r][c].fogLevel = 1;

  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (board[r][c].isGiven)
        revealAround(board, r, c, 1);
}

/**
 * Reveal cells around a center point within given radius.
 */
export function revealAround(board: Board, row: number, col: number, radius: number): void {
  for (let r = row - radius; r <= row + radius; r++) {
    for (let c = col - radius; c <= col + radius; c++) {
      if (r >= 0 && r < 9 && c >= 0 && c < 9) {
        board[r][c].fogLevel = 0;
      }
    }
  }
}

/**
 * Shrink fog: re-fog some edge cells when player makes a mistake.
 */
export function shrinkFog(board: Board): void {
  const toFog: [number, number][] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c].fogLevel === 0 && !board[r][c].isGiven && board[r][c].value === null) {
        let hasAdjacentFog = false;
        for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]] as const) {
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nr >= 9 || nc < 0 || nc >= 9 || board[nr][nc].fogLevel > 0) {
            hasAdjacentFog = true;
            break;
          }
        }
        if (hasAdjacentFog) toFog.push([r, c]);
      }
    }
  }
  const shuffled = toFog.sort(() => Math.random() - 0.5).slice(0, 3);
  for (const [r, c] of shuffled) {
    board[r][c].fogLevel = 1;
  }
}

/**
 * Get fog statistics for UI display.
 */
export function getFogStats(board: Board): { revealed: number; total: number } {
  let revealed = 0;
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (board[r][c].fogLevel === 0) revealed++;
  return { revealed, total: 81 };
}
