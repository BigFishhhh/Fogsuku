import { useGameStore } from '../store/game-store';

export function CompletionScreen() {
  const status = useGameStore(s => s.status);
  const timer = useGameStore(s => s.timer);
  const mistakes = useGameStore(s => s.mistakes);
  const maxMistakes = useGameStore(s => s.maxMistakes);
  const difficulty = useGameStore(s => s.difficulty);
  const mode = useGameStore(s => s.mode);
  const board = useGameStore(s => s.board);

  if (status !== 'completed') return null;

  const isWin = board.every(row => row.every(c => c.value === c.solution));
  const mins = Math.floor(timer / 60);
  const secs = timer % 60;
  const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const modeLabels: Record<string, string> = {
    classic: '经典', fog: '迷雾', decay: '衰变', 'fog+decay': '迷雾+衰变',
  };
  const diffLabels: Record<string, string> = {
    easy: '简单', medium: '中等', hard: '困难', expert: '专家',
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-6">
      <div className="bg-[#1a1a2e] rounded-2xl p-8 max-w-sm w-full flex flex-col items-center gap-4 border border-[#2a2a4a]">
        <div className="text-3xl">
          {isWin ? '🎉' : '💀'}
        </div>
        <h2 className="text-xl font-bold text-[#e0e0e0]">
          {isWin ? '恭喜通关！' : '游戏结束'}
        </h2>
        <div className="flex flex-col gap-1 text-sm text-[#8888aa] text-center">
          <p>{modeLabels[mode]} · {diffLabels[difficulty]}</p>
          <p>用时 {timeStr} · 错误 {mistakes}/{maxMistakes}</p>
        </div>
        <button
          onClick={() => useGameStore.setState({ status: 'menu' })}
          className="
            mt-2 px-8 py-3 rounded-lg font-medium
            bg-[#4fc3f7] text-[#0a0a1a]
            hover:bg-[#81d4fa] transition-all active:scale-95
          "
        >
          再来一局
        </button>
      </div>
    </div>
  );
}
