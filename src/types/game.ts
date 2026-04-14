import type { Board, Coord, Difficulty, GameMode } from './grid';

export type HistoryEntry = {
  coord: Coord;
  prevValue: number | null;
  newValue: number | null;
  prevNotes: number[];
  newNotes: number[];
  type: 'value' | 'note';
};

export type GameStatus = 'menu' | 'playing' | 'paused' | 'completed';

export type GameState = {
  board: Board;
  difficulty: Difficulty;
  mode: GameMode;
  status: GameStatus;
  selectedCell: Coord | null;
  isNoteMode: boolean;
  timer: number;
  mistakes: number;
  maxMistakes: number;
  maxLocks: number;
  usedLocks: number;
  history: HistoryEntry[];
  historyIndex: number;
  cellTimes: number[][];
  startTime: number | null;
};
