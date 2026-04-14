import { useRef, useEffect, useCallback } from 'react';
import { GameRenderer } from '../canvas/renderer';
import { useGameStore } from '../store/game-store';

export function GameBoard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<GameRenderer | null>(null);
  const board = useGameStore(s => s.board);
  const selectedCell = useGameStore(s => s.selectedCell);
  const isNoteMode = useGameStore(s => s.isNoteMode);
  const selectCell = useGameStore(s => s.selectCell);
  const status = useGameStore(s => s.status);

  // Initialize renderer
  useEffect(() => {
    if (!canvasRef.current) return;
    rendererRef.current = new GameRenderer(canvasRef.current);
    const resize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // On mobile: use full width minus padding
      // On desktop: use a comfortable size based on viewport
      const maxSize = Math.min(vw - 32, vh * 0.55, 520);
      const size = Math.max(280, maxSize);
      rendererRef.current!.resize(size);
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  // Render loop
  useEffect(() => {
    if (!rendererRef.current || board.length === 0) return;
    rendererRef.current.render(board, selectedCell, isNoteMode);
  }, [board, selectedCell, isNoteMode]);

  // Handle click/tap
  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (status !== 'playing' || !rendererRef.current) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cell = rendererRef.current.getCellFromPoint(x, y);
    selectCell(cell);
  }, [status, selectCell]);

  return (
    <div className="flex justify-center items-center w-full">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        className="touch-none cursor-pointer"
        style={{ borderRadius: 8 }}
      />
    </div>
  );
}
