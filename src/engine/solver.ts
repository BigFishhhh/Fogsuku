// Sudoku solver using backtracking
// Returns the solved grid or null if unsolvable

type Grid = number[][]; // 0 = empty

export function solve(grid: Grid): Grid | null {
  const g = grid.map(r => [...r]);
  if (backtrack(g)) return g;
  return null;
}

export function countSolutions(grid: Grid, limit = 2): number {
  const g = grid.map(r => [...r]);
  let count = 0;

  function bt(): boolean {
    const empty = findEmpty(g);
    if (!empty) { count++; return count >= limit; }
    const [r, c] = empty;
    for (let n = 1; n <= 9; n++) {
      if (isValid(g, r, c, n)) {
        g[r][c] = n;
        if (bt()) return true;
        g[r][c] = 0;
      }
    }
    return false;
  }

  bt();
  return count;
}

function backtrack(g: Grid): boolean {
  const empty = findEmpty(g);
  if (!empty) return true;
  const [r, c] = empty;
  const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  for (const n of nums) {
    if (isValid(g, r, c, n)) {
      g[r][c] = n;
      if (backtrack(g)) return true;
      g[r][c] = 0;
    }
  }
  return false;
}

function findEmpty(g: Grid): [number, number] | null {
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (g[r][c] === 0) return [r, c];
  return null;
}

function isValid(g: Grid, row: number, col: number, num: number): boolean {
  for (let c = 0; c < 9; c++) if (g[row][c] === num) return false;
  for (let r = 0; r < 9; r++) if (g[r][col] === num) return false;
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  for (let r = br; r < br + 3; r++)
    for (let c = bc; c < bc + 3; c++)
      if (g[r][c] === num) return false;
  return true;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
