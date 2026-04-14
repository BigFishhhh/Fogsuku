export type Coord = [row: number, col: number];

export type CellState = {
  row: number;
  col: number;
  value: number | null;
  solution: number;
  isGiven: boolean;
  notes: number[];
  fogLevel: number;       // 0 = clear, 1 = fully fogged
  decayLevel: number;     // 0 = clear, 1 = fully decayed
  isLocked: boolean;      // locked against decay
};

export type Board = CellState[][];

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type GameMode = 'classic' | 'fog' | 'decay' | 'fog+decay';
