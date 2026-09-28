/** Snake on the home-page loader. The visor occupies cells in the middle. */

export type Dir = 0 | 1 | 2 | 3; // up, right, down, left
type Cell = { x: number; y: number };
type Spark = { x: number; y: number; born: number; angle: number };

const DX = [0, 1, 0, -1] as const;
const DY = [-1, 0, 1, 0] as const;
const START_SPEED = 145;
const MIN_SPEED = 74;
const APPLE = "#cedb58";

export type SnakeGame = {
  steer: (dir: Dir) => void;
  restart: () => void;
  playing: () => boolean;
  over: () => boolean;
  fadeOut: () => void;
  destroy: () => void;
};

export function createSnake(
  canvas: HTMLCanvasElement,
  opts: {
    obstacle: () => DOMRect | null;
    onScore: (score: number) => void;
    onOver: (score: number) => void;
    onApple: (x: number, y: number) => void;
  },
): SnakeGame {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Snake needs a 2D canvas");
  const ctx: CanvasRenderingContext2D = context;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let cellSize = 24;
  let cols = 0;
  let rows = 0;
  let offsetX = 0;
  let offsetY = 0;
  let blocked = new Set<number>();
  let grid: HTMLCanvasElement;
  let snake: Cell[] = [];
  let previous: Cell[] = [];
  let apple: Cell | null = null;
  let direction: Dir = 1;
  let turns: Dir[] = [];
  let score = 0;
  let status: "idle" | "playing" | "over" = "idle";
  let lastStep = 0;
  let crashAt = 0;
  let frame = 0;
  let disposed = false;
  let sparks: Spark[] = [];

  const key = ({ x, y }: Cell) => y * cols + x;
  const inside = ({ x, y }: Cell) => x >= 0 && y >= 0 && x < cols && y < rows;
  const free = (point: Cell) => inside(point) && !blocked.has(key(point));
  const point = ({ x, y }: Cell) => ({
    x: offsetX + (x + 0.5) * cellSize,
    y: offsetY + (y + 0.5) * cellSize,
  });

  function layout() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cellSize = width < 640 ? 20 : 24;
    cols = Math.max(8, Math.floor(width / cellSize));
    rows = Math.max(8, Math.floor(height / cellSize));
    offsetX = (width - cols * cellSize) / 2;
    offsetY = (height - rows * cellSize) / 2;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    blocked = new Set();
    const visor = opts.obstacle();
    if (visor) {
      const centerX = visor.left + visor.width / 2;
      const centerY = visor.top + visor.height / 2;
      const radius = Math.max(visor.width, visor.height) / 2 + cellSize / 2;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const p = point({ x, y });
          if (Math.hypot(p.x - centerX, p.y - centerY) < radius) blocked.add(key({ x, y }));
        }
      }
    }

    grid = document.createElement("canvas");
    grid.width = canvas.width;
    grid.height = canvas.height;
    const g = grid.getContext("2d");
    if (!g) return;
    g.scale(dpr, dpr);
    g.fillStyle = "rgba(125, 172, 228, 0.18)";
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (!free({ x, y })) continue;
        const p = point({ x, y });
        g.beginPath();
        g.arc(p.x, p.y, 1.15, 0, Math.PI * 2);
        g.fill();
      }
    }
  }

  function spawn(heading: Dir): Cell[] {
    const choices: Cell[] = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const head = { x, y };
        // Leave room for the body and a couple of first moves.
        if ([0, 1, 2, 3, -1, -2].every((i) => free({ x: x - DX[heading] * i, y: y - DY[heading] * i }))) {
          choices.push(head);
        }
      }
    }
    choices.sort((a, b) => {
      const distance = (p: Cell) => Math.abs(p.x - cols * 0.23) + Math.abs(p.y - rows * 0.27);
      return distance(a) - distance(b);
    });
    const head = choices[0] ?? { x: 2, y: 2 };
    return Array.from({ length: 4 }, (_, i) => ({
      x: head.x - DX[heading] * i,
      y: head.y - DY[heading] * i,
    }));
  }

  function placeApple() {
    const occupied = new Set(snake.map(key));
    const choices: Cell[] = [];
    const distant: Cell[] = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const candidate = { x, y };
        if (!free(candidate) || occupied.has(key(candidate))) continue;
        choices.push(candidate);
        if (Math.abs(x - snake[0].x) + Math.abs(y - snake[0].y) >= 4) distant.push(candidate);
      }
    }
    const pool = distant.length ? distant : choices;
    apple = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
    if (apple) {
      const p = point(apple);
      canvas.dataset.apple = `${apple.x},${apple.y}`;
      opts.onApple(p.x, p.y);
    } else {
      delete canvas.dataset.apple;
    }
  }

  function reset(heading: Dir, initialScore = 0) {
    direction = heading;
    turns = [];
    score = initialScore;
    sparks = [];
    crashAt = 0;
    snake = spawn(heading);
    previous = snake.map((segment) => ({ ...segment }));
    canvas.dataset.head = `${snake[0].x},${snake[0].y},${direction}`;
    opts.onScore(score);
    placeApple();
  }

  function end(now: number) {
    status = "over";
    crashAt = now;
    opts.onOver(score);
  }

  function step(now: number) {
    if (turns.length) direction = turns.shift()!;
    const head = snake[0];
    const next = {
      x: (head.x + DX[direction] + cols) % cols,
      y: (head.y + DY[direction] + rows) % rows,
    };
    const eating = apple !== null && next.x === apple.x && next.y === apple.y;
    const body = eating ? snake : snake.slice(0, -1);
    if (blocked.has(key(next)) || body.some((segment) => segment.x === next.x && segment.y === next.y)) {
      end(now);
      return;
    }

    previous = snake.map((segment) => ({ ...segment }));
    snake = [next, ...body];
    canvas.dataset.head = `${next.x},${next.y},${direction}`;
    if (eating) {
      previous.push({ ...previous[previous.length - 1] });
      score += 1;
      opts.onScore(score);
      const p = point(next);
      for (let i = 0; i < 8; i++) sparks.push({ ...p, born: now, angle: (i * Math.PI) / 4 });
      placeApple();
      if (!apple) end(now); // The board is full.
    }
  }

  function interpolated(a: Cell, b: Cell, amount: number) {
    // A wrap has two endpoints; drawing through the visor would make a streak.
    if (Math.abs(a.x - b.x) > 1 || Math.abs(a.y - b.y) > 1) return point(b);
    return point({ x: a.x + (b.x - a.x) * amount, y: a.y + (b.y - a.y) * amount });
  }

  function render(now: number) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    if (status === "over" && now - crashAt < 350) {
      ctx.translate(Math.sin(now / 18) * (1 - (now - crashAt) / 350) * 5, 0);
    }
    if (grid) ctx.drawImage(grid, 0, 0, width, height);

    if (apple) {
      const p = point(apple);
      const radius = cellSize * 0.3 * (status === "playing" ? 1 + Math.sin(now / 230) * 0.07 : 1);
      ctx.save();
      ctx.shadowColor = APPLE;
      ctx.shadowBlur = 15;
      ctx.fillStyle = APPLE;
      ctx.beginPath();
      ctx.arc(p.x, p.y + 1, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = "#8fb33a";
      ctx.beginPath();
      ctx.ellipse(p.x + radius * 0.45, p.y - radius * 0.95, radius * 0.4, radius * 0.2, -0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    const speed = Math.max(MIN_SPEED, START_SPEED - score * 4);
    const amount = status === "playing" ? Math.min(1, (now - lastStep) / speed) : 1;
    for (let i = snake.length - 1; i >= 0; i--) {
      const p = interpolated(previous[i] ?? snake[i], snake[i], amount);
      const tail = i / Math.max(1, snake.length - 1);
      const size = cellSize * (i === 0 ? 0.88 : 0.8 - tail * 0.13);
      ctx.save();
      if (i === 0) {
        ctx.fillStyle = "#b9ddfb";
        ctx.shadowColor = "#4d9fff";
        ctx.shadowBlur = 14;
      } else {
        ctx.fillStyle = `rgba(${Math.round(77 + (1 - tail) * 40)}, ${Math.round(159 + (1 - tail) * 30)}, 255, ${0.95 - tail * 0.52})`;
      }
      ctx.beginPath();
      ctx.roundRect(p.x - size / 2, p.y - size / 2, size, size, size * 0.35);
      ctx.fill();
      ctx.restore();
      if (i === 0) {
        const forwardX = DX[direction] * size * 0.18;
        const forwardY = DY[direction] * size * 0.18;
        ctx.fillStyle = "#0a1222";
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(
            p.x + forwardX - DY[direction] * size * 0.2 * side,
            p.y + forwardY + DX[direction] * size * 0.2 * side,
            size * 0.085,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
    }

    sparks = sparks.filter((spark) => now - spark.born < 400);
    for (const spark of sparks) {
      const progress = (now - spark.born) / 400;
      const distance = 5 + progress * cellSize * 1.2;
      ctx.fillStyle = `rgba(206, 219, 88, ${1 - progress})`;
      ctx.beginPath();
      ctx.arc(spark.x + Math.cos(spark.angle) * distance, spark.y + Math.sin(spark.angle) * distance, 2.5 * (1 - progress), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function animate(now: number) {
    if (disposed) return;
    if (status === "playing" && now - lastStep >= Math.max(MIN_SPEED, START_SPEED - score * 4)) {
      lastStep = now; // One move after a tab has been asleep, never a catch-up burst.
      step(now);
    }
    render(now);
    if (status === "playing" || (status === "over" && now - crashAt < 400)) {
      frame = requestAnimationFrame(animate);
    } else {
      frame = 0;
    }
  }

  function start() {
    status = "playing";
    lastStep = performance.now();
    if (!frame) frame = requestAnimationFrame(animate);
  }

  function onResize() {
    const wasPlaying = status === "playing";
    const finalScore = status === "over" ? score : 0;
    layout();
    reset(direction, finalScore);
    if (wasPlaying) {
      lastStep = performance.now();
    } else {
      render(performance.now());
    }
  }

  layout();
  reset(1);
  render(performance.now());
  window.addEventListener("resize", onResize);

  return {
    steer(next) {
      if (disposed || status === "over") return;
      if (status === "idle") {
        reset(next); // The first key determines the heading, including left.
        start();
        return;
      }
      const last = turns[turns.length - 1] ?? direction;
      if (next !== last && next !== ((last + 2) % 4) && turns.length < 2) turns.push(next);
    },
    restart() {
      if (disposed) return;
      reset(1);
      start();
    },
    playing: () => status === "playing",
    over: () => status === "over",
    fadeOut() {
      status = "over";
      cancelAnimationFrame(frame);
      frame = 0;
    },
    destroy() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
  };
}
