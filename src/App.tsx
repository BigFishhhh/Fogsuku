import { useEffect, useCallback } from 'react';
import { GameBoard } from './components/GameBoard';
import { NumberPad } from './components/NumberPad';
import { Toolbar } from './components/Toolbar';
import { Timer } from './components/Timer';
import { GameMenu } from './components/GameMenu';
import { CompletionScreen } from './components/CompletionScreen';
import { CoachPanel } from './components/CoachPanel';
import { ReportView } from './components/ReportView';
import { useGameStore } from './store/game-store';

export default function App() {
  const status = useGameStore(s => s.status);
  const mode = useGameStore(s => s.mode);
  const difficulty = useGameStore(s => s.difficulty);
  const fillNumber = useGameStore(s => s.fillNumber);
  const undo = useGameStore(s => s.undo);
  const redo = useGameStore(s => s.redo);
  const toggleNoteMode = useGameStore(s => s.toggleNoteMode);

  // Keyboard input
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (status !== 'playing') return;
    const num = parseInt(e.key);
    if (num >= 1 && num <= 9) {
      fillNumber(num);
    } else if (e.key === 'z' && (e.metaKey || e.ctrlKey) && e.shiftKey) {
      redo();
    } else if (e.key === 'z' && (e.metaKey || e.ctrlKey)) {
      undo();
    } else if (e.key === 'n') {
      toggleNoteMode();
    }
  }, [status, fillNumber, undo, redo, toggleNoteMode]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const modeLabels: Record<string, string> = {
    classic: '经典', fog: '迷雾', decay: '衰变', 'fog+decay': '迷雾+衰变',
  };
  const diffLabels: Record<string, string> = {
    easy: '简单', medium: '中等', hard: '困难', expert: '专家',
  };

  return (
    <div className="flex flex-col items-center min-h-screen">
      <GameMenu />

      {(status === 'playing' || status === 'paused') && (
        <div className="flex flex-col items-center gap-3 py-4 px-4 w-full max-w-[800px]">
          {/* Header */}
          <div className="flex items-center justify-between w-full max-w-[560px] px-1">
            <button
              onClick={() => useGameStore.setState({ status: 'menu' })}
              className="text-[#8888aa] text-sm hover:text-[#e0e0e0] transition-colors"
            >
              ← 返回
            </button>
            <div className="flex items-center gap-3">
              <span className="text-[#4fc3f7] text-xs">{modeLabels[mode]}</span>
              <span className="text-[#4a4a6a]">·</span>
              <span className="text-[#8888aa] text-xs">{diffLabels[difficulty]}</span>
              <span className="text-[#4a4a6a]">·</span>
              <Timer />
            </div>
          </div>

          {/* Board */}
          <GameBoard />

          {/* Controls */}
          <div className="flex flex-col items-center gap-2 w-full max-w-[560px]">
            <div className="flex items-center justify-center gap-2 w-full flex-wrap">
              <Toolbar />
              <CoachPanel />
            </div>
            <NumberPad />
          </div>
        </div>
      )}

      <CompletionScreen />
      <ReportView />
    </div>
  );
}
