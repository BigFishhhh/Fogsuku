import { useGameStore } from '../store/game-store';

export function Toolbar() {
  const undo = useGameStore(s => s.undo);
  const redo = useGameStore(s => s.redo);
  const toggleNoteMode = useGameStore(s => s.toggleNoteMode);
  const eraseCell = useGameStore(s => s.eraseCell);
  const lockSelectedCell = useGameStore(s => s.lockSelectedCell);
  const isNoteMode = useGameStore(s => s.isNoteMode);
  const status = useGameStore(s => s.status);
  const mistakes = useGameStore(s => s.mistakes);
  const maxMistakes = useGameStore(s => s.maxMistakes);
  const mode = useGameStore(s => s.mode);
  const usedLocks = useGameStore(s => s.usedLocks);
  const maxLocks = useGameStore(s => s.maxLocks);

  if (status !== 'playing') return null;

  const hasDecay = mode === 'decay' || mode === 'fog+decay';

  const btnClass = `
    flex flex-col items-center justify-center gap-0.5
    px-3 py-2 rounded-lg transition-all duration-150
    active:scale-90 text-xs
  `;

  return (
    <>
      <button onClick={undo} className={`${btnClass} bg-[#1e1e3a] text-[#8888aa] hover:bg-[#2a2a4a]`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 10h10a5 5 0 0 1 0 10H9" /><path d="M3 10l4-4" /><path d="M3 10l4 4" />
        </svg>
        撤销
      </button>
      <button onClick={redo} className={`${btnClass} bg-[#1e1e3a] text-[#8888aa] hover:bg-[#2a2a4a]`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 10H11a5 5 0 0 0 0 10h4" /><path d="M21 10l-4-4" /><path d="M21 10l-4 4" />
        </svg>
        重做
      </button>
      <button onClick={eraseCell} className={`${btnClass} bg-[#1e1e3a] text-[#8888aa] hover:bg-[#2a2a4a]`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M20 5H9l-7 7 7 7h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Z" /><path d="m18 9-6 6" /><path d="m12 9 6 6" />
        </svg>
        擦除
      </button>
      <button
        onClick={toggleNoteMode}
        className={`${btnClass} ${isNoteMode ? 'bg-[#2a1a3a] text-[#ab47bc]' : 'bg-[#1e1e3a] text-[#8888aa] hover:bg-[#2a2a4a]'}`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
        笔记
      </button>
      {hasDecay && (
        <button
          onClick={lockSelectedCell}
          className={`${btnClass} ${usedLocks >= maxLocks ? 'bg-[#1e1e3a] text-[#4a4a6a] cursor-not-allowed' : 'bg-[#1e1e3a] text-[#ffa726] hover:bg-[#2a2a4a]'}`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          锁定 {maxLocks - usedLocks}
        </button>
      )}
      <div className={`${btnClass} bg-[#1e1e3a] text-[#ef5350]`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" /><path d="M15 9l-6 6" /><path d="M9 9l6 6" />
        </svg>
        {mistakes}/{maxMistakes}
      </div>
    </>
  );
}
