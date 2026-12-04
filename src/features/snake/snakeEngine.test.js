import { describe, expect, it } from 'vitest';
import { GRID_SIZE, getTickDuration, makeInitialGame, pickFood, tickGame } from './snakeEngine';

describe('Snake game rules', () => {
  it('spawns food outside the snake', () => {
    const game = makeInitialGame(() => 0);
    expect(game.food).not.toBeNull();
    expect(game.snake.some((s) => s.x === game.food.x && s.y === game.food.y)).toBe(false);
  });

  it('does not permit an immediate reverse move', () => {
    const game = makeInitialGame(() => 0);
    const next = tickGame(game, 'left');
    expect(next.snake[0]).toEqual({ x: 11, y: 10 });
  });

  it('adds length and ten points after eating', () => {
    const game = { ...makeInitialGame(), food: { x: 11, y: 10 } };
    const next = tickGame(game, 'right', () => 0);
    expect(next.score).toBe(10);
    expect(next.snake).toHaveLength(game.snake.length + 1);
    expect(next.food).not.toEqual(next.snake[0]);
  });

  it('allows moving into the vacated tail square', () => {
    const game = {
      ...makeInitialGame(),
      snake: [{ x: 1, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 2 }, { x: 2, y: 1 }],
      direction: 'right', food: { x: 9, y: 9 },
    };
    const next = tickGame(game, 'right');
    expect(next.gameOver).toBe(false);
    expect(next.snake[0]).toEqual({ x: 2, y: 1 });
  });

  it('ends when hitting a wall', () => {
    const game = { ...makeInitialGame(), snake: [{ x: GRID_SIZE - 1, y: 10 }], direction: 'right', food: { x: 1, y: 1 } };
    expect(tickGame(game, 'right').gameOver).toBe(true);
  });

  it('ends when colliding with its own body', () => {
    const game = {
      ...makeInitialGame(),
      snake: [{ x: 5, y: 5 }, { x: 5, y: 4 }, { x: 6, y: 4 }, { x: 6, y: 5 }, { x: 7, y: 5 }],
      direction: 'right', food: { x: 1, y: 1 },
    };
    expect(tickGame(game, 'right').gameOver).toBe(true);
  });

  it('speeds up but never exceeds the minimum interval', () => {
    expect(getTickDuration(10)).toBeLessThan(getTickDuration(0));
    expect(getTickDuration(100000)).toBe(75);
  });

  it('reports no food if the board is full', () => {
    const allCells = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => ({ x: i % GRID_SIZE, y: Math.floor(i / GRID_SIZE) }));
    expect(pickFood(allCells)).toBeNull();
  });
});
