import { useGameStore } from '../store/game-store';
import type { Difficulty, GameMode } from '../types/grid';

const MODES: { id: GameMode; label: string; desc: string; icon: string }[] = [
  { id: 'classic', label: '经典', desc: '标准数独', icon: '🎯' },
  { id: 'fog', label: '迷雾', desc: '探索未知', icon: '🌫️' },
  { id: 'decay', label: '衰变', desc: '与时间赛跑', icon: '⏳' },
  { id: 'fog+decay', label: '迷雾+衰变', desc: '终极挑战', icon: '💀' },
];

const DIFFICULTIES: { id: Difficulty; label: string; color: string }[] = [
  { id: 'easy', label: '简单', color: '#66bb6a' },
  { id: 'medium', label: '中等', color: '#4fc3f7' },
  { id: 'hard', label: '困难', color: '#ffa726' },
  { id: 'expert', label: '专家', color: '#ef5350' },
];

export function GameMenu() {
  const newGame = useGameStore(s => s.newGame);
  const status = useGameStore(s => s.status);

  if (status === 'playing' || status === 'paused') return null;

  const handleStart = (difficulty: Difficulty, mode: GameMode) => {
    newGame(difficulty, mode);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full px-8 py-12 gap-12">
      {/* Logo */}
      <div className="flex flex-col items-center gap-4">
        <h1 style={{ fontSize: 'clamp(3rem, 8vw, 5rem)' }} className="font-bold tracking-tight leading-none">
          <span className="text-[#4fc3f7]">Fog</span>
          <span className="text-[#e0e0e0]">suku</span>
        </h1>
        <p className="text-[#8888aa]" style={{ fontSize: 'clamp(1rem, 2.5vw, 1.5rem)' }}>
          迷雾中的数独冒险
        </p>
      </div>

      {/* Mode selection — 2x2 grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full" style={{ maxWidth: 'min(90vw, 960px)' }}>
        {MODES.map(mode => (
          <div
            key={mode.id}
            className="flex flex-col gap-4 p-6 sm:p-8 rounded-2xl bg-[#1e1e3a]/60 border border-[#2a2a4a] hover:border-[#4a4a6a] transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl sm:text-3xl">{mode.icon}</span>
              <div>
                <span className="text-[#e0e0e0] text-lg sm:text-xl font-semibold">{mode.label}</span>
                <span className="text-[#8888aa] text-sm sm:text-base ml-2">— {mode.desc}</span>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {DIFFICULTIES.map(diff => (
                <button
                  key={`${mode.id}-${diff.id}`}
                  onClick={() => handleStart(diff.id, mode.id)}
                  className="
                    py-3.5 sm:py-4 rounded-xl text-sm sm:text-base font-semibold
                    bg-[#0a0a1a]/60 hover:bg-[#2a2a4a]
                    transition-all duration-150 active:scale-95
                    cursor-pointer
                  "
                  style={{ color: diff.color }}
                >
                  {diff.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <p className="text-[#4a4a6a] text-base mt-2">
        填对扩视野 · 填错起迷雾 · 数字会消失
      </p>
    </div>
  );
}
