import { create } from 'zustand';
import type { GameState, HistoryEntry } from '../types/game';
import type { Board, Coord, Difficulty, GameMode } from '../types/grid';
import { generatePuzzle } from '../engine/generator';
import { isCorrect, isBoardComplete } from '../engine/validator';
import { applyEntry, revertEntry } from '../engine/history';
import { initFog, revealAround, shrinkFog } from '../engine/fog-system';
import { tickDecay, lockCell } from '../engine/decay-system';

type GameActions = {
  newGame: (difficulty: Difficulty, mode: GameMode) => void;
  selectCell: (coord: Coord | null) => void;
  fillNumber: (num: number) => void;
  toggleNote: (num: number) => void;
  toggleNoteMode: () => void;
  undo: () => void;
  redo: () => void;
  tick: () => void;
  pause: () => void;
  resume: () => void;
  lockSelectedCell: () => void;
  eraseCell: () => void;
};

const initialCellTimes = () => Array.from({ length: 9 }, () => Array(9).fill(0));

export const useGameStore = create<GameState & GameActions>((set, get) => ({
  board: [],
  difficulty: 'easy',
  mode: 'classic',
  status: 'menu',
  selectedCell: null,
  isNoteMode: false,
  timer: 0,
  mistakes: 0,
  maxMistakes: 3,
  maxLocks: 5,
  usedLocks: 0,
  history: [],
  historyIndex: -1,
  cellTimes: initialCellTimes(),
  startTime: null,

  newGame: (difficulty, mode) => {
    const board = generatePuzzle(difficulty);
    if (mode === 'fog' || mode === 'fog+decay') {
      initFog(board);
    }
    set({
      board,
      difficulty,
      mode,
      status: 'playing',
      selectedCell: null,
      isNoteMode: false,
      timer: 0,
      mistakes: 0,
      maxMistakes: 3,
      maxLocks: mode === 'decay' || mode === 'fog+decay'
        ? (difficulty === 'easy' ? 5 : difficulty === 'medium' ? 4 : difficulty === 'hard' ? 3 : 2)
        : 0,
      usedLocks: 0,
      history: [],
      historyIndex: -1,
      cellTimes: initialCellTimes(),
      startTime: Date.now(),
    });
  },

  selectCell: (coord) => set({ selectedCell: coord }),

  fillNumber: (num) => {
    const { board, selectedCell, status, mode, isNoteMode } = get();
    if (status !== 'playing' || !selectedCell) return;
    const [r, c] = selectedCell;
    const cell = board[r][c];
    if (cell.isGiven) return;
    if (cell.fogLevel > 0.5) return;

    if (isNoteMode) {
      get().toggleNote(num);
      return;
    }

    const entry: HistoryEntry = {
      coord: selectedCell,
      prevValue: cell.value,
      newValue: num,
      prevNotes: [...cell.notes],
      newNotes: [],
      type: 'value',
    };

    const newBoard = board.map(row => row.map(c => ({ ...c, notes: [...c.notes] })));
    newBoard[r][c].value = num;
    newBoard[r][c].notes = [];

    const correct = isCorrect(board, r, c, num);
    let mistakes = get().mistakes;

    if (!correct) {
      mistakes++;
    }

    // Fog: reveal on correct, shrink on wrong
    if (mode === 'fog' || mode === 'fog+decay') {
      if (correct) {
        revealAround(newBoard, r, c, 2);
      } else {
        shrinkFog(newBoard);
      }
    }

    const history = get().history.slice(0, get().historyIndex + 1);
    history.push(entry);

    const completed = isBoardComplete(newBoard);

    set({
      board: newBoard,
      mistakes,
      history,
      historyIndex: history.length - 1,
      status: completed ? 'completed' : mistakes >= get().maxMistakes ? 'completed' : 'playing',
    });
  },

  toggleNote: (num) => {
    const { board, selectedCell, status } = get();
    if (status !== 'playing' || !selectedCell) return;
    const [r, c] = selectedCell;
    const cell = board[r][c];
    if (cell.isGiven || cell.value !== null) return;
    if (cell.fogLevel > 0.5) return;

    const prevNotes = [...cell.notes];
    const newNotes = prevNotes.includes(num)
      ? prevNotes.filter(n => n !== num)
      : [...prevNotes, num].sort();

    const entry: HistoryEntry = {
      coord: selectedCell,
      prevValue: null,
      newValue: null,
      prevNotes,
      newNotes,
      type: 'note',
    };

    const newBoard = board.map(row => row.map(c => ({ ...c, notes: [...c.notes] })));
    newBoard[r][c].notes = newNotes;

    const history = get().history.slice(0, get().historyIndex + 1);
    history.push(entry);

    set({ board: newBoard, history, historyIndex: history.length - 1 });
  },

  toggleNoteMode: () => set(s => ({ isNoteMode: !s.isNoteMode })),

  undo: () => {
    const { board, history, historyIndex } = get();
    if (historyIndex < 0) return;
    const entry = history[historyIndex];
    const newBoard = board.map(row => row.map(c => ({ ...c, notes: [...c.notes] })));
    revertEntry(newBoard, entry);
    set({ board: newBoard, historyIndex: historyIndex - 1 });
  },

  redo: () => {
    const { board, history, historyIndex } = get();
    if (historyIndex >= history.length - 1) return;
    const entry = history[historyIndex + 1];
    const newBoard = board.map(row => row.map(c => ({ ...c, notes: [...c.notes] })));
    applyEntry(newBoard, entry);
    set({ board: newBoard, historyIndex: historyIndex + 1 });
  },

  tick: () => {
    const { status, selectedCell, cellTimes, mode, board, difficulty, timer } = get();
    if (status !== 'playing') return;

    const newTimer = timer + 1;

    // Time decay: update decay levels
    if (mode === 'decay' || mode === 'fog+decay') {
      const newBoard = board.map(row => row.map(c => ({ ...c, notes: [...c.notes] })));
      tickDecay(newBoard, difficulty, newTimer);
      set({ board: newBoard, timer: newTimer });
    } else {
      set({ timer: newTimer });
    }

    // Track time per cell
    if (selectedCell) {
      const [r, c] = selectedCell;
      const newTimes = cellTimes.map(row => [...row]);
      newTimes[r][c]++;
      set({ cellTimes: newTimes });
    }
  },

  lockSelectedCell: () => {
    const { board, selectedCell, usedLocks, maxLocks, mode } = get();
    if (!selectedCell) return;
    if (mode !== 'decay' && mode !== 'fog+decay') return;
    const [r, c] = selectedCell;
    const newBoard = board.map(row => row.map(c => ({ ...c, notes: [...c.notes] })));
    if (lockCell(newBoard, r, c, usedLocks, maxLocks)) {
      set({ board: newBoard, usedLocks: usedLocks + 1 });
    }
  },

  eraseCell: () => {
    const { board, selectedCell, status } = get();
    if (status !== 'playing' || !selectedCell) return;
    const [r, c] = selectedCell;
    const cell = board[r][c];
    if (cell.isGiven) return;
    if (cell.value === null && cell.notes.length === 0) return;

    const entry: HistoryEntry = {
      coord: selectedCell,
      prevValue: cell.value,
      newValue: null,
      prevNotes: [...cell.notes],
      newNotes: [],
      type: 'value',
    };

    const newBoard = board.map(row => row.map(c => ({ ...c, notes: [...c.notes] })));
    newBoard[r][c].value = null;
    newBoard[r][c].notes = [];

    const history = get().history.slice(0, get().historyIndex + 1);
    history.push(entry);

    set({ board: newBoard, history, historyIndex: history.length - 1 });
  },

  pause: () => set({ status: 'paused' }),
  resume: () => set({ status: 'playing' }),
}));
