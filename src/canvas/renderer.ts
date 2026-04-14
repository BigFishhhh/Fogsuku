import type { Board, Coord } from '../types/grid';

const COLORS = {
  bg: '#1e1e3a',
  gridLine: '#2a2a4a',
  boxLine: '#4a4a6a',
  given: '#4fc3f7',
  player: '#e0e0e0',
  note: '#8888aa',
  selected: 'rgba(79, 195, 247, 0.15)',
  selectedBorder: 'rgba(79, 195, 247, 0.6)',
  sameNumber: 'rgba(79, 195, 247, 0.08)',
  error: 'rgba(239, 83, 80, 0.3)',
  correct: 'rgba(102, 187, 106, 0.3)',
  fog: '#0d0d2b',
  fogEdge: 'rgba(79, 195, 247, 0.1)',
};

export class GameRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cellSize = 0;
  private padding = 0;
  private boardSize = 0;
  private dpr = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.dpr = window.devicePixelRatio || 1;
  }

  resize(width: number) {
    this.dpr = window.devicePixelRatio || 1;
    this.padding = Math.floor(width * 0.02);
    this.boardSize = width - this.padding * 2;
    this.cellSize = this.boardSize / 9;

    this.canvas.width = width * this.dpr;
    this.canvas.height = width * this.dpr;
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${width}px`;
    this.ctx.scale(this.dpr, this.dpr);
  }

  render(board: Board, selectedCell: Coord | null, isNoteMode: boolean) {
    const ctx = this.ctx;
    const { cellSize, padding } = this;

    // Clear
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Board background
    ctx.fillStyle = COLORS.bg;
    ctx.beginPath();
    ctx.roundRect(padding - 4, padding - 4, this.boardSize + 8, this.boardSize + 8, 8);
    ctx.fill();

    // Highlight selected row/col/box
    if (selectedCell) {
      const [sr, sc] = selectedCell;
      ctx.fillStyle = COLORS.sameNumber;
      // Row
      for (let c = 0; c < 9; c++) {
        ctx.fillRect(padding + c * cellSize, padding + sr * cellSize, cellSize, cellSize);
      }
      // Col
      for (let r = 0; r < 9; r++) {
        ctx.fillRect(padding + sc * cellSize, padding + r * cellSize, cellSize, cellSize);
      }
      // Box
      const br = Math.floor(sr / 3) * 3;
      const bc = Math.floor(sc / 3) * 3;
      for (let r = br; r < br + 3; r++) {
        for (let c = bc; c < bc + 3; c++) {
          ctx.fillRect(padding + c * cellSize, padding + r * cellSize, cellSize, cellSize);
        }
      }
      // Selected cell
      ctx.fillStyle = COLORS.selected;
      ctx.fillRect(padding + sc * cellSize, padding + sr * cellSize, cellSize, cellSize);
    }

    // Highlight same numbers
    if (selectedCell) {
      const [sr, sc] = selectedCell;
      const selectedValue = board[sr][sc].value;
      if (selectedValue) {
        ctx.fillStyle = COLORS.sameNumber;
        for (let r = 0; r < 9; r++) {
          for (let c = 0; c < 9; c++) {
            if (board[r][c].value === selectedValue && (r !== sr || c !== sc)) {
              ctx.fillRect(padding + c * cellSize, padding + r * cellSize, cellSize, cellSize);
            }
          }
        }
      }
    }

    // Grid lines
    ctx.strokeStyle = COLORS.gridLine;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 9; i++) {
      const x = padding + i * cellSize;
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, padding + this.boardSize);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(padding, x);
      ctx.lineTo(padding + this.boardSize, x);
      ctx.stroke();
    }

    // Box lines (thicker)
    ctx.strokeStyle = COLORS.boxLine;
    ctx.lineWidth = 2.5;
    for (let i = 0; i <= 3; i++) {
      const x = padding + i * cellSize * 3;
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, padding + this.boardSize);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(padding, x);
      ctx.lineTo(padding + this.boardSize, x);
      ctx.stroke();
    }

    // Numbers and notes
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const cell = board[r][c];
        const x = padding + c * cellSize;
        const y = padding + r * cellSize;

        if (cell.value !== null) {
          const fontSize = cellSize * 0.55;
          ctx.font = `600 ${fontSize}px 'JetBrains Mono', monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          // Decay effect: reduce opacity
          const opacity = Math.max(0, 1 - cell.decayLevel);
          ctx.fillStyle = cell.isGiven
            ? `rgba(79, 195, 247, ${opacity})`
            : `rgba(224, 224, 224, ${opacity})`;

          // Decay blur effect
          if (cell.decayLevel > 0.3) {
            ctx.filter = `blur(${cell.decayLevel * 3}px)`;
          }

          ctx.fillText(String(cell.value), x + cellSize / 2, y + cellSize / 2);
          ctx.filter = 'none';
        } else if (cell.notes.length > 0) {
          const noteSize = cellSize * 0.22;
          ctx.font = `400 ${noteSize}px 'JetBrains Mono', monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = COLORS.note;

          for (const n of cell.notes) {
            const nr = Math.floor((n - 1) / 3);
            const nc = (n - 1) % 3;
            const nx = x + (nc + 0.5) * (cellSize / 3);
            const ny = y + (nr + 0.5) * (cellSize / 3);
            ctx.fillText(String(n), nx, ny);
          }
        }
      }
    }

    // Fog overlay
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const cell = board[r][c];
        if (cell.fogLevel > 0) {
          const x = padding + c * cellSize;
          const y = padding + r * cellSize;
          const cx = x + cellSize / 2;
          const cy = y + cellSize / 2;

          // Fog fill
          ctx.fillStyle = `rgba(13, 13, 43, ${cell.fogLevel * 0.92})`;
          ctx.fillRect(x, y, cellSize, cellSize);

          // Fog edge glow
          if (cell.fogLevel < 1) {
            const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, cellSize * 0.8);
            grad.addColorStop(0, `rgba(79, 195, 247, ${(1 - cell.fogLevel) * 0.08})`);
            grad.addColorStop(1, 'transparent');
            ctx.fillStyle = grad;
            ctx.fillRect(x - cellSize * 0.3, y - cellSize * 0.3, cellSize * 1.6, cellSize * 1.6);
          }
        }
      }
    }

    // Selected cell border glow
    if (selectedCell) {
      const [sr, sc] = selectedCell;
      const x = padding + sc * cellSize;
      const y = padding + sr * cellSize;
      ctx.strokeStyle = COLORS.selectedBorder;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, cellSize - 2, cellSize - 2);

      // Glow effect
      ctx.shadowColor = COLORS.given;
      ctx.shadowBlur = 8;
      ctx.strokeRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
      ctx.shadowBlur = 0;
    }

    // Note mode indicator
    if (isNoteMode && selectedCell) {
      const [sr, sc] = selectedCell;
      const x = padding + sc * cellSize;
      const y = padding + sr * cellSize;
      ctx.fillStyle = 'rgba(171, 71, 188, 0.15)';
      ctx.fillRect(x, y, cellSize, cellSize);
    }
  }

  getCellFromPoint(px: number, py: number): Coord | null {
    const { padding, cellSize } = this;
    const col = Math.floor((px - padding) / cellSize);
    const row = Math.floor((py - padding) / cellSize);
    if (row >= 0 && row < 9 && col >= 0 && col < 9) return [row, col];
    return null;
  }
}
