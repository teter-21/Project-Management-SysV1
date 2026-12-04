import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DIRECTIONS, INITIAL_TICK_MS, getTickDuration, isReverseDirection,
  makeInitialGame, tickGame,
} from '../features/snake/snakeEngine';

export function useSnakeGame(onFinish) {
  const [game, setGame] = useState(() => makeInitialGame());
  const [status, setStatus] = useState('idle');
  const [tickDuration, setTickDuration] = useState(INITIAL_TICK_MS);
  const gameRef = useRef(game);
  const directionRef = useRef('right');
  const queuedDirectionRef = useRef(null);
  const onFinishRef = useRef(onFinish);
  const runIdRef = useRef(0);

  useEffect(() => { onFinishRef.current = onFinish; }, [onFinish]);

  const start = useCallback(() => {
    const fresh = makeInitialGame();
    runIdRef.current += 1;
    gameRef.current = fresh;
    directionRef.current = 'right';
    queuedDirectionRef.current = null;
    setGame(fresh);
    setTickDuration(INITIAL_TICK_MS);
    setStatus('playing');
  }, []);

  const turn = useCallback((requested) => {
    if (status !== 'playing' || !DIRECTIONS[requested]) return;
    // Permit at most one turn per tick to prevent instant 180-degree reversals.
    if (queuedDirectionRef.current !== null) return;
    if (requested === directionRef.current || isReverseDirection(directionRef.current, requested)) return;
    queuedDirectionRef.current = requested;
  }, [status]);

  const togglePause = useCallback(() => {
    setStatus((current) => current === 'playing' ? 'paused' : current === 'paused' ? 'playing' : current);
  }, []);

  useEffect(() => {
    if (status !== 'playing') return;
    const timer = window.setInterval(() => {
      if (gameRef.current.gameOver || gameRef.current.won) return;
      const nextDirection = queuedDirectionRef.current ?? directionRef.current;
      queuedDirectionRef.current = null;
      directionRef.current = nextDirection;
      const next = tickGame(gameRef.current, nextDirection);
      gameRef.current = next;
      setGame(next);
      if (next.gameOver || next.won) {
        setStatus(next.won ? 'won' : 'over');
        onFinishRef.current?.(next.score, runIdRef.current);
      } else {
        const desiredDuration = getTickDuration(next.score);
        if (desiredDuration !== tickDuration) setTickDuration(desiredDuration);
      }
    }, tickDuration);
    return () => window.clearInterval(timer);
  }, [status, tickDuration]);

  useEffect(() => {
    // Pause when the tab is hidden so an unattended game does not end unexpectedly.
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        setStatus((current) => current === 'playing' ? 'paused' : current);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  return { game, status, tickDuration, start, turn, togglePause };
}
