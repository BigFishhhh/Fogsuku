import { useGameStore } from '../store/game-store';
import type { Difficulty, GameMode } from '../types/grid';

const MODES: { id: GameMode; label: string; desc: string }[] = [
  { id: 'classic', label: '经典', desc: '标准数独' },
  { id: 'fog', label: '迷雾', desc: '探索未知' },
  { id: 'decay', label: '衰变', desc: '与时间赛跑' },
  { id: 'fog+decay', label: '迷雾+衰变', desc: '终极挑战' },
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
    <div className="flex flex-col items-center justify-center min-h-screen px-6 gap-8">
      {/* Logo */}
      <div className="flex flex-col items-center gap-2">
        <h1 className="text-4xl font-bold tracking-tight">
          <span className="text-[#4fc3f7]">Fog</span>
          <span className="text-[#e0e0e0]">suku</span>
        </h1>
        <p className="text-[#8888aa] text-sm">迷雾中的数独冒险</p>
      </div>

      {/* Mode selection */}
      <div className="flex flex-col gap-3 w-full max-w-sm">
        {MODES.map(mode => (
          <div key={mode.id} className="flex flex-col gap-2">
            <div className="flex items-center gap-2 px-1">
              <span className="text-[#e0e0e0] text-sm font-medium">{mode.label}</span>
              <span className="text-[#8888aa] text-xs">— {mode.desc}</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {DIFFICULTIES.map(diff => (
                <button
                  key={`${mode.id}-${diff.id}`}
                  onClick={() => handleStart(diff.id, mode.id)}
                  className="
                    py-2.5 rounded-lg text-xs font-medium
                    bg-[#1e1e3a] hover:bg-[#2a2a4a]
                    transition-all duration-150 active:scale-95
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
      <p className="text-[#4a4a6a] text-xs mt-4">
        填对扩视野 · 填错起迷雾 · 数字会消失
      </p>
    </div>
  );
}
