export const GRID_SIZE = 20;
export const POINTS_PER_FOOD = 10;
export const INITIAL_TICK_MS = 160;
export const MIN_TICK_MS = 75;

export const DIRECTIONS = Object.freeze({
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
});

export function positionEquals(a, b) {
  return a.x === b.x && a.y === b.y;
}

export function isReverseDirection(current, requested) {
  const a = DIRECTIONS[current];
  const b = DIRECTIONS[requested];
  return Boolean(a && b && a.x + b.x === 0 && a.y + b.y === 0);
}

export function pickFood(snake, random = Math.random) {
  const occupied = new Set(snake.map(({ x, y }) => `${x},${y}`));
  const vacant = [];

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (!occupied.has(`${x},${y}`)) vacant.push({ x, y });
    }
  }

  if (vacant.length === 0) return null;
  const randomIndex = Math.max(0, Math.min(vacant.length - 1, Math.floor(random() * vacant.length)));
  return vacant[randomIndex];
}

export function makeInitialGame(random = Math.random) {
  const snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  return {
    snake,
    food: pickFood(snake, random),
    direction: 'right',
    score: 0,
    gameOver: false,
    won: false,
  };
}

export function tickGame(game, requestedDirection, random = Math.random) {
  if (game.gameOver || game.won) return game;
  const direction = DIRECTIONS[requestedDirection] ? requestedDirection : game.direction;
  const moving = isReverseDirection(game.direction, direction) ? game.direction : direction;
  const vector = DIRECTIONS[moving];
  const head = { x: game.snake[0].x + vector.x, y: game.snake[0].y + vector.y };
  const wallHit = head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE;
  const eating = Boolean(game.food && positionEquals(head, game.food));

  // On a non-eating move, the tail vacates its square before collision testing.
  const body = eating ? game.snake : game.snake.slice(0, -1);
  const bodyHit = body.some((segment) => positionEquals(segment, head));
  if (wallHit || bodyHit) return { ...game, gameOver: true };

  const snake = [head, ...(eating ? game.snake : game.snake.slice(0, -1))];
  const food = eating ? pickFood(snake, random) : game.food;
  return {
    snake,
    food,
    direction: moving,
    score: game.score + (eating ? POINTS_PER_FOOD : 0),
    gameOver: false,
    won: food === null,
  };
}

export function getTickDuration(score) {
  return Math.max(MIN_TICK_MS, INITIAL_TICK_MS - Math.floor(score / POINTS_PER_FOOD) * 6);
}
