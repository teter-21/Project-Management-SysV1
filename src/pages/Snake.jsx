import { useCallback, useEffect, useRef, useState } from "react";
import { Gamepad2, Pause, Play, RotateCcw, Sparkles, Zap } from "lucide-react";
import SnakeBoard from "../components/snake/SnakeBoard";
import SnakeControls from "../components/snake/SnakeControls";
import SnakeLeaderboard from "../components/snake/SnakeLeaderboard";
import { useSnakeGame } from "../hooks/useSnakeGame";
import { useAuth } from "../hooks/useAuth";
import { supabase } from "../lib/supabaseClient";
import {
  getMySnakeBest,
  getSnakeLeaderboards,
  saveSnakeScore,
} from "../features/snake/snakeService";

const KEY_DIRECTIONS = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
};

function Snake() {
  const { user } = useAuth();
  const [personalBest, setPersonalBest] = useState(0);
  const [leaderboards, setLeaderboards] = useState({ highest: [], lowest: [] });
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);
  const [leaderboardError, setLeaderboardError] = useState("");
  const [saveStatus, setSaveStatus] = useState("idle");
  const [saveError, setSaveError] = useState("");
  const [lastRun, setLastRun] = useState(null);
  const latestRunId = useRef(0);
  const savingRuns = useRef(new Set());
  const savedRuns = useRef(new Set());

  const loadLeaderboards = useCallback(async () => {
    try {
      const result = await getSnakeLeaderboards();
      setLeaderboards(result);
      setLeaderboardError("");
    } catch (error) {
      setLeaderboardError(error.message || "Unable to load leaderboards.");
    } finally {
      setLeaderboardLoading(false);
    }
  }, []);

  // Only a successful database insert counts as a recorded run.
  const persistRun = useCallback(
    async (score, runId) => {
      if (savingRuns.current.has(runId) || savedRuns.current.has(runId)) return;
      savingRuns.current.add(runId);
      if (latestRunId.current === runId) {
        setSaveStatus("saving");
        setSaveError("");
      }
      try {
        await saveSnakeScore(score);
        savedRuns.current.add(runId);
        setPersonalBest((best) => Math.max(best, score));
        if (latestRunId.current === runId) setSaveStatus("saved");
        void loadLeaderboards();
      } catch (error) {
        if (latestRunId.current === runId) {
          setSaveStatus("error");
          setSaveError(error.message || "Score could not be saved.");
        }
      } finally {
        savingRuns.current.delete(runId);
      }
    },
    [loadLeaderboards],
  );

  const onFinish = useCallback(
    (score, runId) => {
      latestRunId.current = runId;
      setLastRun({ score, runId });
      void persistRun(score, runId);
    },
    [persistRun],
  );

  const { game, status, start, turn, togglePause } = useSnakeGame(onFinish);

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    getMySnakeBest(user.id)
      .then((best) => {
        if (active) setPersonalBest((current) => Math.max(current, best));
      })
      .catch((error) => console.error("Personal best unavailable:", error));
    return () => {
      active = false;
    };
  }, [user?.id]);

  // Listen for keyboard input to control the snake and pause/resume the game.
  useEffect(() => {
    let active = true;

    // Fetch the initial leaderboard data.
    getSnakeLeaderboards()
      .then((result) => {
        if (!active) return;

        setLeaderboards(result);
        setLeaderboardError("");
      })
      .catch((error) => {
        if (!active) return;

        setLeaderboardError(error.message || "Unable to load leaderboards.");
      })
      .finally(() => {
        if (active) {
          setLeaderboardLoading(false);
        }
      });

    // Listen for newly saved game scores.
    const channel = supabase
      .channel("snake-break-room-scores")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "snake_game_scores",
        },
        () => {
          void loadLeaderboards();
        },
      )
      .subscribe();

    // Refresh when the browser window gains focus.
    function onFocus() {
      void loadLeaderboards();
    }

    window.addEventListener("focus", onFocus);

    return () => {
      active = false;

      window.removeEventListener("focus", onFocus);
      void supabase.removeChannel(channel);
    };
  }, [loadLeaderboards]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const tag = event.target?.tagName?.toLowerCase();
      if (
        ["input", "textarea", "select"].includes(tag) ||
        event.target?.isContentEditable
      )
        return;
      const requested =
        KEY_DIRECTIONS[event.key] || KEY_DIRECTIONS[event.key.toLowerCase()];
      if (requested && status === "playing") {
        if (event.key.startsWith("Arrow")) event.preventDefault();
        turn(requested);
      } else if (
        event.code === "Space" &&
        (status === "playing" || status === "paused")
      ) {
        event.preventDefault();
        togglePause();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [status, turn, togglePause]);

  function beginGame() {
    latestRunId.current = 0;
    setSaveStatus("idle");
    setSaveError("");
    setLastRun(null);
    start();
  }

  function refreshLeaderboards() {
    setLeaderboardLoading(true);
    void loadLeaderboards();
  }

  const overlay = status !== "playing";
  return (
    <section className="page snake-page">
      <div className="page-heading snake-page-heading">
        <div className="snake-heading-icon">
          <Gamepad2 size={26} aria-hidden="true" />
        </div>
        <div>
          <h1>
            Break Room <span className="snake-heading-dot">·</span> Snake
          </h1>
          <p>
            Take a short break, collect food, and climb the team leaderboard.
          </p>
        </div>
      </div>

      <div className="snake-page-layout">
        <section
          className="section-card snake-game-card"
          aria-label="Snake game"
        >
          <div className="snake-game-topline">
            <div className="snake-game-chip">Classic Mode</div>
            <div className="snake-game-speed">
              <Zap size={15} aria-hidden="true" /> Level{" "}
              {Math.floor(game.score / 10) + 1}
            </div>
          </div>
          <div className="snake-scoreboard" aria-live="polite">
            <div>
              <span>YOUR SCORE</span>
              <strong>{game.score}</strong>
            </div>
            <div>
              <span>PERSONAL BEST</span>
              <strong>{Math.max(personalBest, game.score)}</strong>
            </div>
          </div>

          <div className="snake-stage">
            <SnakeBoard game={game} />
            {overlay && (
              <div className="snake-stage-overlay">
                <div className="snake-overlay-dialog" role="status">
                  {status === "idle" && (
                    <>
                      <div className="snake-overlay-icon">
                        <Gamepad2 size={30} aria-hidden="true" />
                      </div>
                      <h2>Ready to play?</h2>
                      <p>
                        Grab the golden food. Avoid walls and your own tail.
                      </p>
                      <button
                        type="button"
                        className="snake-primary-button"
                        onClick={beginGame}
                      >
                        <Play size={17} aria-hidden="true" /> Start Game
                      </button>
                    </>
                  )}
                  {status === "paused" && (
                    <>
                      <div className="snake-overlay-icon">
                        <Pause size={29} aria-hidden="true" />
                      </div>
                      <h2>Game paused</h2>
                      <p>Pick up right where you left off.</p>
                      <button
                        type="button"
                        className="snake-primary-button"
                        onClick={togglePause}
                      >
                        <Play size={17} aria-hidden="true" /> Resume
                      </button>
                    </>
                  )}
                  {(status === "over" || status === "won") && (
                    <>
                      <div className="snake-overlay-icon">
                        <Gamepad2 size={29} aria-hidden="true" />
                      </div>
                      <h2>{status === "won" ? "You won!" : "Game over"}</h2>
                      <p>
                        Final score{" "}
                        <strong className="snake-final-score">
                          {game.score}
                        </strong>
                      </p>
                      <button
                        type="button"
                        className="snake-primary-button"
                        onClick={beginGame}
                      >
                        <RotateCcw size={17} aria-hidden="true" /> Play Again
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="snake-game-actions">
            <div className="snake-keyboard-hint">
              <kbd>↑</kbd>
              <kbd>↓</kbd>
              <kbd>←</kbd>
              <kbd>→</kbd> or <kbd>W</kbd>
              <kbd>A</kbd>
              <kbd>S</kbd>
              <kbd>D</kbd> to move · <kbd>Space</kbd> to pause
            </div>
            <button
              type="button"
              className="snake-pause-button"
              onClick={togglePause}
              disabled={status !== "playing" && status !== "paused"}
            >
              {status === "paused" ? (
                <Play size={16} aria-hidden="true" />
              ) : (
                <Pause size={16} aria-hidden="true" />
              )}
              {status === "paused" ? "Resume" : "Pause"}
            </button>
          </div>
          <SnakeControls onDirection={turn} disabled={status !== "playing"} />
          {saveStatus === "saving" && (
            <p className="snake-save-message" role="status">
              Saving your completed run...
            </p>
          )}
          {saveStatus === "saved" && (
            <p className="snake-save-message is-success" role="status">
              Score saved to the leaderboard.
            </p>
          )}
          {saveStatus === "error" && lastRun && (
            <div className="snake-save-error" role="alert">
              <span>{saveError}</span>
              <button
                type="button"
                onClick={() => {
                  void persistRun(lastRun.score, lastRun.runId);
                }}
              >
                Retry saving
              </button>
            </div>
          )}
        </section>

        <SnakeLeaderboard
          highest={leaderboards.highest}
          lowest={leaderboards.lowest}
          userId={user?.id}
          loading={leaderboardLoading}
          error={leaderboardError}
          onRefresh={refreshLeaderboards}
        />
      </div>
    </section>
  );
}

export default Snake;
