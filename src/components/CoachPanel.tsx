import { useState } from 'react';
import { useGameStore } from '../store/game-store';
import { generateHint, type Hint } from '../coach/hint-generator';

export function CoachPanel() {
  const board = useGameStore(s => s.board);
  const status = useGameStore(s => s.status);
  const selectCell = useGameStore(s => s.selectCell);
  const [hint, setHint] = useState<Hint | null>(null);
  const [showHint, setShowHint] = useState(false);

  if (status !== 'playing') return null;

  const handleHint = () => {
    const h = generateHint(board);
    setHint(h);
    setShowHint(true);
    if (h) {
      selectCell([h.row, h.col]);
    }
  };

  return (
    <>
      <button
        onClick={handleHint}
        className="
          flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs
          bg-[#1a2a1a] text-[#66bb6a] hover:bg-[#2a3a2a]
          transition-all duration-150 active:scale-95
        "
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><path d="M12 17h.01" />
        </svg>
        AI 提示
      </button>

      {showHint && hint && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-40 px-4 pb-4">
          <div className="bg-[#1a1a2e] rounded-xl p-5 max-w-sm w-full border border-[#2a2a4a] animate-slide-up">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[#66bb6a] text-sm font-medium">
                AI 教练 · Level {hint.level}
              </span>
              <span className="text-[#4a4a6a] text-xs">
                {hint.level === 1 ? '方向提示' : hint.level === 2 ? '区域提示' : '技巧提示'}
              </span>
            </div>
            <p className="text-[#e0e0e0] text-sm leading-relaxed">{hint.message}</p>
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => { setShowHint(false); }}
                className="flex-1 py-2 rounded-lg text-xs bg-[#2a2a4a] text-[#8888aa] hover:bg-[#3a3a5a] transition-all"
              >
                知道了
              </button>
              <button
                onClick={handleHint}
                className="flex-1 py-2 rounded-lg text-xs bg-[#1a2a1a] text-[#66bb6a] hover:bg-[#2a3a2a] transition-all"
              >
                再提示一下
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
