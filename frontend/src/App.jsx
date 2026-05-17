import { useEffect, useMemo, useRef, useState } from "react";

const GAME_DURATION = 30;
const BUG_SIZE = 56;
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const initialLeaderboardState = {
  status: "idle",
  items: [],
  error: "",
};

function randomPosition(areaWidth, areaHeight) {
  const maxX = Math.max(0, areaWidth - BUG_SIZE);
  const maxY = Math.max(0, areaHeight - BUG_SIZE);

  return {
    x: Math.floor(Math.random() * (maxX + 1)),
    y: Math.floor(Math.random() * (maxY + 1)),
  };
}

export default function App() {
  const areaRef = useRef(null);
  const timerRef = useRef(null);
  const scoreRef = useRef(0);
  const [name, setName] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [bugPosition, setBugPosition] = useState({ x: 120, y: 120 });
  const [bugKey, setBugKey] = useState(0);
  const [submitStatus, setSubmitStatus] = useState("idle");
  const [submitError, setSubmitError] = useState("");
  const [leaderboard, setLeaderboard] = useState(initialLeaderboardState);

  const formattedTitle = useMemo(() => {
    if (gameOver) {
      return "Fim de jogo";
    }
    if (gameStarted) {
      return `${timeLeft}s restantes`;
    }
    return "Catch the Bugs";
  }, [gameOver, gameStarted, timeLeft]);

  function placeBug() {
    const rect = areaRef.current?.getBoundingClientRect();
    if (!rect) {
      setBugPosition(randomPosition(640, 420));
      return;
    }

    setBugPosition(randomPosition(rect.width, rect.height));
  }

  function startGame() {
    const trimmedName = name.trim();
    if (!trimmedName) {
      return;
    }

    setPlayerName(trimmedName);
    setScore(0);
    scoreRef.current = 0;
    setTimeLeft(GAME_DURATION);
    setGameOver(false);
    setSubmitStatus("idle");
    setSubmitError("");
    setLeaderboard(initialLeaderboardState);
    setGameStarted(true);
    setBugKey((current) => current + 1);
  }

  function endGame(finalScore) {
    setGameStarted(false);
    setGameOver(true);
    setSubmitStatus("loading");
    setSubmitError("");

    fetch(`${API_URL}/score`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: playerName,
        score: finalScore,
      }),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Falha ao salvar a pontuação");
        }
        setSubmitStatus("success");
        loadLeaderboard();
      })
      .catch((error) => {
        setSubmitStatus("error");
        setSubmitError(error.message || "Não foi possível salvar o score");
      });
  }

  function handleBugClick() {
    if (!gameStarted) {
      return;
    }

    setScore((current) => {
      const nextScore = current + 1;
      scoreRef.current = nextScore;
      return nextScore;
    });
    setBugKey((current) => current + 1);
  }

  function loadLeaderboard() {
    setLeaderboard((current) => ({ ...current, status: "loading", error: "" }));

    fetch(`${API_URL}/leaderboard`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Falha ao carregar leaderboard");
        }
        return response.json();
      })
      .then((data) => {
        setLeaderboard({
          status: "success",
          items: Array.isArray(data) ? data : [],
          error: "",
        });
      })
      .catch((error) => {
        setLeaderboard({
          status: "error",
          items: [],
          error: error.message || "Não foi possível carregar o leaderboard",
        });
      });
  }

  useEffect(() => {
    if (!gameStarted) {
      return undefined;
    }

    placeBug();
    timerRef.current = window.setInterval(() => {
      setTimeLeft((current) => {
        if (current <= 1) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
          const finalScore = scoreRef.current;
          window.setTimeout(() => endGame(finalScore), 0);
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [gameStarted]);

  useEffect(() => {
    if (gameStarted) {
      placeBug();
    }
  }, [bugKey, gameStarted]);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  return (
    <main className="app-shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Mini jogo full-stack em Docker</p>
          <h1>Catch the Bugs</h1>
          <p className="subtitle">
            Clique nos bugs antes que o tempo acabe. Cada acerto vale 1 ponto.
          </p>
        </div>

        <div className="status-card">
          <span className="status-label">{formattedTitle}</span>
          <strong>{gameStarted ? `${score} pontos` : `${score} no round atual`}</strong>
          <span className="status-hint">
            {gameStarted ? `Jogando como ${playerName}` : "O leaderboard é salvo em memória"}
          </span>
        </div>
      </section>

      {!gameStarted && !gameOver && (
        <section className="panel start-panel">
          <label htmlFor="player-name">Seu nome</label>
          <div className="start-row">
            <input
              id="player-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Digite seu nome"
              maxLength={20}
            />
            <button type="button" onClick={startGame}>
              Começar
            </button>
          </div>
        </section>
      )}

      {(gameStarted || gameOver) && (
        <section className="game-layout">
          <div className="panel game-panel">
            <div className="game-topbar">
              <div>
                <span>Tempo</span>
                <strong>{timeLeft}s</strong>
              </div>
              <div>
                <span>Score</span>
                <strong>{score}</strong>
              </div>
            </div>

            <div ref={areaRef} className="play-area">
              {gameStarted && (
                <button
                  key={bugKey}
                  type="button"
                  className="bug"
                  onClick={handleBugClick}
                  style={{
                    left: `${bugPosition.x}px`,
                    top: `${bugPosition.y}px`,
                  }}
                  aria-label="Bug"
                >
                  🐞
                </button>
              )}

              {gameOver && (
                <div className="round-over">
                  <h2>Partida encerrada</h2>
                  <p>
                    Você fez <strong>{score} pontos</strong>, {playerName}.
                  </p>
                  {submitStatus === "loading" && <p>Enviando score...</p>}
                  {submitStatus === "error" && <p className="error">{submitError}</p>}
                  {submitStatus !== "loading" && (
                    <button
                      type="button"
                      onClick={() => {
                        setGameOver(false);
                        setName(playerName);
                      }}
                    >
                      Jogar novamente
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <aside className="panel leaderboard-panel">
            <div className="section-head">
              <h2>Leaderboard</h2>
              <button type="button" onClick={loadLeaderboard} className="ghost">
                Atualizar
              </button>
            </div>

            {leaderboard.status === "loading" && <p>Carregando ranking...</p>}
            {leaderboard.status === "error" && <p className="error">{leaderboard.error}</p>}

            <ol className="leaderboard-list">
              {leaderboard.items.map((entry, index) => (
                <li key={`${entry.name}-${entry.score}-${index}`}>
                  <span>
                    <strong>#{index + 1}</strong> {entry.name}
                  </span>
                  <strong>{entry.score}</strong>
                </li>
              ))}
            </ol>

            {!leaderboard.items.length && leaderboard.status === "success" && (
              <p className="empty-state">Nenhum score ainda. Seja o primeiro!</p>
            )}
          </aside>
        </section>
      )}
    </main>
  );
}
