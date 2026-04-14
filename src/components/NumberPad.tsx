import { useGameStore } from '../store/game-store';

export function NumberPad() {
  const fillNumber = useGameStore(s => s.fillNumber);
  const isNoteMode = useGameStore(s => s.isNoteMode);
  const status = useGameStore(s => s.status);

  if (status !== 'playing') return null;

  return (
    <div className="grid grid-cols-9 gap-1.5 w-full max-w-[560px] px-2">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
        <button
          key={n}
          onClick={() => fillNumber(n)}
          className={`
            aspect-square rounded-lg text-lg font-semibold
            transition-all duration-150 active:scale-90
            ${isNoteMode
              ? 'bg-[#2a1a3a] text-[#ab47bc] hover:bg-[#3a2a4a]'
              : 'bg-[#1e1e3a] text-[#4fc3f7] hover:bg-[#2a2a4a]'
            }
          `}
          style={{ minHeight: 44, minWidth: 44 }}
        >
          {n}
        </button>
      ))}
    </div>
  );
}
