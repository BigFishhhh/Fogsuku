import { useMemo } from 'react';
import { useGameStore } from '../store/game-store';
import { generateReport } from '../coach/report';
import type { Technique } from '../coach/techniques';

const TECHNIQUE_LABELS: Record<Technique, string> = {
  naked_single: '裸单',
  hidden_single: '隐单',
  pointing_pair: '指向对',
  box_line: '区块排除',
  naked_pair: '裸对',
  hidden_pair: '隐对',
  x_wing: 'X-Wing',
  guess: '猜测',
};

const TECHNIQUE_COLORS: Record<Technique, string> = {
  naked_single: '#4fc3f7',
  hidden_single: '#66bb6a',
  pointing_pair: '#ffa726',
  box_line: '#ab47bc',
  naked_pair: '#ef5350',
  hidden_pair: '#26c6da',
  x_wing: '#ff7043',
  guess: '#8888aa',
};

export function ReportView() {
  const board = useGameStore(s => s.board);
  const history = useGameStore(s => s.history);
  const cellTimes = useGameStore(s => s.cellTimes);
  const timer = useGameStore(s => s.timer);
  const status = useGameStore(s => s.status);

  const report = useMemo(() => {
    if (status !== 'completed' || board.length === 0) return null;
    return generateReport(board, history, cellTimes, timer);
  }, [status, board, history, cellTimes, timer]);

  if (!report) return null;

  const totalMoves = Object.values(report.techniqueDistribution).reduce((a, b) => a + b, 0);

  // Find max time for heatmap normalization
  let maxTime = 1;
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (report.heatmap[r][c] > maxTime) maxTime = report.heatmap[r][c];

  return (
    <div className="flex flex-col gap-4 w-full max-w-sm mx-auto mt-4 px-4">
      <h3 className="text-[#4fc3f7] text-sm font-medium text-center">解题分析</h3>

      {/* Technique distribution */}
      <div className="bg-[#1e1e3a] rounded-lg p-4">
        <p className="text-[#8888aa] text-xs mb-3">技巧使用分布</p>
        <div className="flex flex-col gap-1.5">
          {(Object.entries(report.techniqueDistribution) as [Technique, number][])
            .filter(([, count]) => count > 0)
            .sort(([, a], [, b]) => b - a)
            .map(([tech, count]) => (
              <div key={tech} className="flex items-center gap-2">
                <span className="text-xs w-12 text-right" style={{ color: TECHNIQUE_COLORS[tech] }}>
                  {TECHNIQUE_LABELS[tech]}
                </span>
                <div className="flex-1 h-3 bg-[#0a0a1a] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${(count / totalMoves) * 100}%`,
                      backgroundColor: TECHNIQUE_COLORS[tech],
                      opacity: 0.7,
                    }}
                  />
                </div>
                <span className="text-xs text-[#8888aa] w-6">{count}</span>
              </div>
            ))}
        </div>
      </div>

      {/* Heatmap */}
      <div className="bg-[#1e1e3a] rounded-lg p-4">
        <p className="text-[#8888aa] text-xs mb-3">卡壳热力图（红=慢，蓝=快）</p>
        <div className="grid grid-cols-9 gap-0.5 mx-auto" style={{ maxWidth: 200 }}>
          {report.heatmap.flatMap((row, r) =>
            row.map((time, c) => {
              const intensity = time / maxTime;
              const r_color = Math.round(intensity * 239);
              const b_color = Math.round((1 - intensity) * 247);
              return (
                <div
                  key={`${r}-${c}`}
                  className="aspect-square rounded-sm"
                  style={{
                    backgroundColor: time === 0
                      ? '#1a1a2e'
                      : `rgb(${r_color}, ${Math.round(50 + (1-intensity) * 100)}, ${b_color})`,
                  }}
                />
              );
            })
          )}
        </div>
      </div>

      {/* Suggestions */}
      <div className="bg-[#1e1e3a] rounded-lg p-4">
        <p className="text-[#8888aa] text-xs mb-2">改进建议</p>
        {report.suggestions.map((s, i) => (
          <p key={i} className="text-[#e0e0e0] text-xs leading-relaxed mb-1">• {s}</p>
        ))}
      </div>
    </div>
  );
}
