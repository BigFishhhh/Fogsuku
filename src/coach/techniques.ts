// Sudoku solving techniques identification

import type { Board } from '../types/grid';

export type Technique =
  | 'naked_single'      // 裸单 — 格子只有一个候选数
  | 'hidden_single'     // 隐单 — 某数字在行/列/宫中只有一个位置
  | 'pointing_pair'     // 指向对 — 宫内候选数限定在一行/列
  | 'box_line'          // 区块排除
  | 'naked_pair'        // 裸对
  | 'hidden_pair'       // 隐对
  | 'x_wing'            // X-Wing
  | 'guess';            // 猜测/无法识别

export type TechniqueResult = {
  technique: Technique;
  row: number;
  col: number;
  value: number;
  explanation: string;
};

/**
 * Get all candidates for a cell based on current board state.
 */
export function getCandidates(board: Board, row: number, col: number): number[] {
  if (board[row][col].value !== null) return [];
  const used = new Set<number>();

  // Row
  for (let c = 0; c < 9; c++) {
    const v = board[row][c].value;
    if (v) used.add(v);
  }
  // Col
  for (let r = 0; r < 9; r++) {
    const v = board[r][col].value;
    if (v) used.add(v);
  }
  // Box
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  for (let r = br; r < br + 3; r++)
    for (let c = bc; c < bc + 3; c++) {
      const v = board[r][c].value;
      if (v) used.add(v);
    }

  return [1,2,3,4,5,6,7,8,9].filter(n => !used.has(n));
}

/**
 * Find the easiest next move and identify which technique solves it.
 */
export function findNextMove(board: Board): TechniqueResult | null {
  // 1. Naked single: cell with only one candidate
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c].value !== null) continue;
      const cands = getCandidates(board, r, c);
      if (cands.length === 1) {
        return {
          technique: 'naked_single',
          row: r, col: c, value: cands[0],
          explanation: `R${r+1}C${c+1} 只有一个候选数 ${cands[0]}（裸单）`,
        };
      }
    }
  }

  // 2. Hidden single: number appears in only one cell in row/col/box
  // Check rows
  for (let r = 0; r < 9; r++) {
    for (let n = 1; n <= 9; n++) {
      const positions: number[] = [];
      for (let c = 0; c < 9; c++) {
        if (board[r][c].value === n) { positions.length = 0; break; }
        if (board[r][c].value === null && getCandidates(board, r, c).includes(n)) {
          positions.push(c);
        }
      }
      if (positions.length === 1) {
        return {
          technique: 'hidden_single',
          row: r, col: positions[0], value: n,
          explanation: `第 ${r+1} 行中，${n} 只能放在第 ${positions[0]+1} 列（隐单）`,
        };
      }
    }
  }

  // Check cols
  for (let c = 0; c < 9; c++) {
    for (let n = 1; n <= 9; n++) {
      const positions: number[] = [];
      for (let r = 0; r < 9; r++) {
        if (board[r][c].value === n) { positions.length = 0; break; }
        if (board[r][c].value === null && getCandidates(board, r, c).includes(n)) {
          positions.push(r);
        }
      }
      if (positions.length === 1) {
        return {
          technique: 'hidden_single',
          row: positions[0], col: c, value: n,
          explanation: `第 ${c+1} 列中，${n} 只能放在第 ${positions[0]+1} 行（隐单）`,
        };
      }
    }
  }

  // Check boxes
  for (let br = 0; br < 9; br += 3) {
    for (let bc = 0; bc < 9; bc += 3) {
      for (let n = 1; n <= 9; n++) {
        const positions: [number, number][] = [];
        let found = false;
        for (let r = br; r < br + 3; r++) {
          for (let c = bc; c < bc + 3; c++) {
            if (board[r][c].value === n) { found = true; break; }
            if (board[r][c].value === null && getCandidates(board, r, c).includes(n)) {
              positions.push([r, c]);
            }
          }
          if (found) break;
        }
        if (!found && positions.length === 1) {
          const [r, c] = positions[0];
          return {
            technique: 'hidden_single',
            row: r, col: c, value: n,
            explanation: `宫格中，${n} 只能放在 R${r+1}C${c+1}（隐单）`,
          };
        }
      }
    }
  }

  return null;
}

/**
 * Identify which technique was likely used for a given move.
 */
export function identifyTechnique(board: Board, row: number, col: number, value: number): Technique {
  const cands = getCandidates(board, row, col);
  if (cands.length === 1 && cands[0] === value) return 'naked_single';

  // Check hidden single in row
  let countInRow = 0;
  for (let c = 0; c < 9; c++) {
    if (board[row][c].value === null && getCandidates(board, row, c).includes(value)) countInRow++;
  }
  if (countInRow === 1) return 'hidden_single';

  // Check hidden single in col
  let countInCol = 0;
  for (let r = 0; r < 9; r++) {
    if (board[r][col].value === null && getCandidates(board, r, col).includes(value)) countInCol++;
  }
  if (countInCol === 1) return 'hidden_single';

  // Check hidden single in box
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  let countInBox = 0;
  for (let r = br; r < br + 3; r++)
    for (let c = bc; c < bc + 3; c++)
      if (board[r][c].value === null && getCandidates(board, r, c).includes(value)) countInBox++;
  if (countInBox === 1) return 'hidden_single';

  return 'guess';
}
