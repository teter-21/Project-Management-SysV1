import { useEffect, useRef } from 'react';
import { GRID_SIZE } from '../../features/snake/snakeEngine';

const BOARD_PIXELS = 440;
const CELL = BOARD_PIXELS / GRID_SIZE;

function drawBoard(ctx, game, time) {
  ctx.fillStyle = '#0b1529';
  ctx.fillRect(0, 0, BOARD_PIXELS, BOARD_PIXELS);

  // Keep grid lines subtle to make the snake and food the focal points.
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.065)';
  ctx.lineWidth = 1;
  for (let cell = 1; cell < GRID_SIZE; cell += 1) {
    const location = cell * CELL + 0.5;
    ctx.beginPath();
    ctx.moveTo(location, 0);
    ctx.lineTo(location, BOARD_PIXELS);
    ctx.moveTo(0, location);
    ctx.lineTo(BOARD_PIXELS, location);
    ctx.stroke();
  }

  if (game.food) {
    const cx = game.food.x * CELL + CELL / 2;
    const cy = game.food.y * CELL + CELL / 2;
    const pulse = Math.sin(time / 240) * 1.2;
    ctx.save();
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(cx, cy, 7.1 + pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  game.snake.forEach(({ x, y }, index) => {
    const isHead = index === 0;
    ctx.fillStyle = isHead ? '#a5b4fc' : index % 2 === 0 ? '#6366f1' : '#7479f4';
    ctx.beginPath();
    ctx.roundRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4, isHead ? 7 : 5);
    ctx.fill();
  });

  const head = game.snake[0];
  if (!head) return;
  const eyes = game.direction === 'right' ? [[0.62, 0.32], [0.62, 0.68]]
    : game.direction === 'left' ? [[0.32, 0.32], [0.32, 0.68]]
      : game.direction === 'up' ? [[0.32, 0.32], [0.68, 0.32]]
        : [[0.32, 0.68], [0.68, 0.68]];
  ctx.fillStyle = '#121a31';
  for (const [eyeX, eyeY] of eyes) {
    ctx.beginPath();
    ctx.arc(head.x * CELL + CELL * eyeX, head.y * CELL + CELL * eyeY, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function SnakeBoard({ game }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = BOARD_PIXELS * scale;
    canvas.height = BOARD_PIXELS * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    let frameId;
    const render = (timestamp) => {
      drawBoard(ctx, game, timestamp);
      frameId = window.requestAnimationFrame(render);
    };
    frameId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(frameId);
  }, [game]);

  return <canvas ref={canvasRef} className="snake-canvas" role="img" aria-label="Snake game grid" />;
}

export default SnakeBoard;
