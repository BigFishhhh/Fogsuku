import { useEffect } from 'react';
import { useGameStore } from '../store/game-store';

export function Timer() {
  const timer = useGameStore(s => s.timer);
  const status = useGameStore(s => s.status);
  const tick = useGameStore(s => s.tick);

  useEffect(() => {
    if (status !== 'playing') return;
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [status, tick]);

  const mins = Math.floor(timer / 60);
  const secs = timer % 60;
  const display = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="text-[#8888aa] text-sm font-mono tracking-wider">
      {display}
    </div>
  );
}
