import React, { useEffect, useMemo, useState } from "react";
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
  increment,
} from "firebase/firestore";

/*
REAL-TIME MULTIPLAYER SETUP
1. Create a Firebase project.
2. Create a Firestore database.
3. Replace the firebaseConfig values below with your Firebase web app config.
4. Deploy the app using Vercel, Netlify, Firebase Hosting, or StackBlitz.
*/

const firebaseConfig = {
  apiKey: "AIzaSyBcEa7xNQ9fTYWrJ6d4nvT48DZ6HE6TnsI",
  authDomain: "fab50-fc05d.firebaseapp.com",
  projectId: "fab50-fc05d",
  storageBucket: "fab50-fc05d.firebasestorage.app",
  messagingSenderId: "937070516085",
  appId: "1:937070516085:web:26bebcd5aeeab66ea0e53c"
};

const firebaseConfigured = !firebaseConfig.apiKey.includes("YOUR_");
const app = firebaseConfigured ? initializeApp(firebaseConfig) : null;
const db = firebaseConfigured ? getFirestore(app) : null;

const GAME_ID = "Tiffany-50";
const JOIN_PASSWORD = "fab50";
const ADMIN_PIN = "5050";
const QUESTION_SECONDS = 20;
const CORRECT_BASE_POINTS = 500;
const SPEED_BONUS_POINTS = 500;
const WRONG_PENALTY = -200;

const questions = [
  {
    id: "q1",
    text: "If Tiff could only wear one designer for the rest of her life, who would it be?",
    options: ["Alo", "Gucci", "Louis Vuitton", "Nike", "Zara"],
    correctIndex: 1,
  },
  {
    id: "q2",
    text: "If Tiff could live anywhere for a year, where would she go?",
    options: ["New York", "Miami", "Los Angeles", "Manila (BGC)"],
    correctIndex: 3,
  },
  {
    id: "q3",
    text: "Would Tiff rather have a night out at...?",
    options: ["Guvernment", "Phoenix", "Fluid"],
    correctIndex: 1,
  },
  {
    id: "q4",
    text: "It is Sunday night and Tiff is relaxing on the couch. What is she most looking forward to?",
    options: ["Watching Black-themed romcoms", "Instagram rabbit hole", "Reading erotica"],
    correctIndex: 2,
  },
  {
    id: "q5",
    text: "How would Tiff finish this sentence: You can take anything away EXCEPT my...",
    options: ["Coffee in the morning", "Weekly lashes", "Vic Sotto"],
    correctIndex: 2,
  },
  {
    id: "q6",
    text: "Who is most likely to push Tiff's frustration button?",
    options: ["Nuelle", "Sheldon", "Tricia"],
    correctIndex: 2,
  },
  {
    id: "q7",
    text: "If you were going to set Tiff up on a date, who would she pick?",
    options: ["Boris Kodjoe", "Brad Pitt", "Idris Elba", "Morris Chestnut"],
    correctIndex: 3,
  },
  {
    id: "q8",
    text: "What was Tiff's strange childhood obsession?",
    options: ["Option 1", "Option 2", "Option 3"],
    correctIndex: 2,
  },
  {
    id: "q9",
    text: "Would Tiff rather plan a party or attend a party?",
    options: ["Plan", "Attend"],
    correctIndex: 1,
  },
  {
    id: "q10",
    text: "Would Tiff rather kiss me in public or in private?",
    options: ["Public", "Private", "Not at all"],
    correctIndex: 1,
  },
];

const palette = {
  silver: "#c9c9c9",
  brightSilver: "#f2f2f2",
  green: "#0f8f68",
  red: "#b91c1c",
};

const styles = {
  page: {
    minHeight: "100vh",
    background:
      "radial-gradient(circle at top, rgba(255,255,255,0.10), transparent 30%), linear-gradient(135deg, #000000, #101010 45%, #222222)",
    color: "white",
    fontFamily: "Georgia, 'Times New Roman', serif",
    padding: 16,
    boxSizing: "border-box",
  },
  center: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    boxSizing: "border-box",
  },
  card: {
    background: "linear-gradient(180deg, rgba(255,255,255,0.10), rgba(255,255,255,0.04))",
    border: "1px solid #c9c9c9",
    borderRadius: 24,
    boxShadow: "0 24px 70px rgba(0,0,0,0.55)",
    padding: 24,
    backdropFilter: "blur(10px)",
  },
  decoLine: {
    height: 1,
    background: "linear-gradient(90deg, transparent, #f4f4f4, #8e8e8e, #f4f4f4, transparent)",
    margin: "16px 0",
  },
  input: {
    width: "100%",
    padding: "14px 16px",
    borderRadius: 14,
    border: "1px solid #c9c9c9",
    fontSize: 16,
    boxSizing: "border-box",
    marginTop: 10,
    background: "#111",
    color: "white",
  },
  button: {
    width: "100%",
    padding: "14px 16px",
    borderRadius: 18,
    border: "1px solid #f2f2f2",
    background: "linear-gradient(180deg, #f8f8f8, #bdbdbd)",
    color: "black",
    fontWeight: 800,
    fontSize: 16,
    cursor: "pointer",
    marginTop: 12,
    fontFamily: "Arial, sans-serif",
  },
  secondaryButton: {
    padding: "10px 14px",
    borderRadius: 14,
    border: "1px solid #c9c9c9",
    background: "rgba(255,255,255,0.08)",
    color: "white",
    fontWeight: 700,
    cursor: "pointer",
    fontFamily: "Arial, sans-serif",
  },
  option: {
    width: "100%",
    padding: 16,
    borderRadius: 18,
    border: "1px solid rgba(255,255,255,0.35)",
    background: "rgba(255,255,255,0.08)",
    color: "white",
    fontWeight: 650,
    fontSize: 17,
    cursor: "pointer",
    textAlign: "left",
    marginBottom: 12,
    fontFamily: "Arial, sans-serif",
  },
};

function makePlayerId() {
  const existing = window.localStorage.getItem("tiffanyQuizPlayerId");
  if (existing) return existing;
  const id = crypto.randomUUID();
  window.localStorage.setItem("tiffanyQuizPlayerId", id);
  return id;
}

function calculatePoints(question, selectedIndex, startedAt) {
  const isCorrect = selectedIndex === question.correctIndex;
  const elapsedMs = Date.now() - startedAt;
  const elapsedSeconds = Math.min(elapsedMs / 1000, QUESTION_SECONDS);
  const speedRatio = Math.max((QUESTION_SECONDS - elapsedSeconds) / QUESTION_SECONDS, 0);
  return isCorrect ? Math.round(CORRECT_BASE_POINTS + SPEED_BONUS_POINTS * speedRatio) : WRONG_PENALTY;
}

export default function PartyQuizMultiplayer() {
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [playerId, setPlayerId] = useState("");
  const [joined, setJoined] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [adminPin, setAdminPin] = useState("");
  const [hostMode, setHostMode] = useState(false);
  const [game, setGame] = useState({ currentIndex: 0, questionStartedAt: Date.now(), showAnswer: false });
  const [players, setPlayers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [lastPoints, setLastPoints] = useState(null);
  const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS);
  const [message, setMessage] = useState("");

  const currentQuestion = questions[game.currentIndex] || questions[0];
  const finished = game.currentIndex === questions.length - 1;

  useEffect(() => {
    if (!firebaseConfigured || !db) return undefined;

    const gameRef = doc(db, "games", GAME_ID);
    const unsubscribeGame = onSnapshot(gameRef, async (snapshot) => {
      if (!snapshot.exists()) {
        await setDoc(gameRef, {
          currentIndex: 0,
          questionStartedAt: Date.now(),
          showAnswer: false,
          updatedAt: serverTimestamp(),
        });
        return;
      }
      setGame(snapshot.data());
      setSelected(null);
      setAnswered(false);
      setLastPoints(null);
    });

    const unsubscribePlayers = onSnapshot(collection(db, "games", GAME_ID, "players"), (snapshot) => {
      setPlayers(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubscribeGame();
      unsubscribePlayers();
    };
  }, []);

  useEffect(() => {
    if (!joined) return undefined;

    const intervalId = window.setInterval(() => {
      const startedAt = game.questionStartedAt || Date.now();
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      const remaining = Math.max(QUESTION_SECONDS - elapsed, 0);
      setTimeLeft(remaining);
    }, 250);

    return () => window.clearInterval(intervalId);
  }, [joined, game.questionStartedAt, game.currentIndex]);

  const leaderboard = useMemo(() => {
    return [...players].sort((a, b) => (b.score || 0) - (a.score || 0));
  }, [players]);

  const currentPlayer = players.find((p) => p.id === playerId);
  const rank = leaderboard.findIndex((player) => player.id === playerId) + 1;

  async function joinGame() {
    if (!playerName.trim()) return;
    const id = makePlayerId();
    setPlayerId(id);

    await setDoc(
      doc(db, "games", GAME_ID, "players", id),
      {
        name: playerName.trim(),
        score: currentPlayer?.score || 0,
        joinedAt: serverTimestamp(),
        lastSeenAt: serverTimestamp(),
      },
      { merge: true }
    );

    setJoined(true);
  }

  async function submitAnswer(optionIndex) {
    if (answered || game.showAnswer || timeLeft <= 0) return;

    const answerId = `${playerId}_${currentQuestion.id}`;
    const answerRef = doc(db, "games", GAME_ID, "answers", answerId);
    const existingAnswer = await getDoc(answerRef);

    if (existingAnswer.exists()) {
      setMessage("You already answered this question.");
      setAnswered(true);
      return;
    }

    const points = calculatePoints(currentQuestion, optionIndex, game.questionStartedAt);

    await setDoc(answerRef, {
      playerId,
      playerName,
      questionId: currentQuestion.id,
      selectedIndex: optionIndex,
      correct: optionIndex === currentQuestion.correctIndex,
      points,
      answeredAt: serverTimestamp(),
    });

    await updateDoc(doc(db, "games", GAME_ID, "players", playerId), {
      score: increment(points),
      lastAnsweredAt: serverTimestamp(),
    });

    setSelected(optionIndex);
    setAnswered(true);
    setLastPoints(points);
    setMessage("");
  }

  async function revealAnswer() {
    await updateDoc(doc(db, "games", GAME_ID), {
      showAnswer: true,
      updatedAt: serverTimestamp(),
    });
  }

  async function nextQuestion() {
    const next = game.currentIndex + 1;
    if (next >= questions.length) return;

    await updateDoc(doc(db, "games", GAME_ID), {
      currentIndex: next,
      questionStartedAt: Date.now(),
      showAnswer: false,
      updatedAt: serverTimestamp(),
    });
  }

  async function resetGame() {
    await setDoc(doc(db, "games", GAME_ID), {
      currentIndex: 0,
      questionStartedAt: Date.now(),
      showAnswer: false,
      updatedAt: serverTimestamp(),
    });
    setSelected(null);
    setAnswered(false);
    setLastPoints(null);
  }

  if (!firebaseConfigured) {
    return (
      <main style={{ ...styles.page, ...styles.center }}>
        <section style={{ ...styles.card, width: "100%", maxWidth: 620 }}>
          <h1 style={{ fontSize: 34, margin: 0 }}>Firebase setup required</h1>
          <div style={styles.decoLine} />
          <p style={{ color: palette.silver, fontFamily: "Arial, sans-serif" }}>
            Replace the firebaseConfig placeholder values at the top of the file before testing multiplayer.
          </p>
        </section>
      </main>
    );
  }

  if (!unlocked) {
    return (
      <main style={{ ...styles.page, ...styles.center }}>
        <section style={{ ...styles.card, width: "100%", maxWidth: 460 }}>
          <h1 style={{ fontSize: 38, margin: 0 }}>Private Party Quiz</h1>
          <div style={styles.decoLine} />
          <p style={{ color: palette.silver }}>Enter the party password.</p>
          <input style={styles.input} type="password" placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} />
          <button style={styles.button} onClick={() => setUnlocked(password === JOIN_PASSWORD)}>Unlock Quiz</button>
        </section>
      </main>
    );
  }

  if (!joined) {
    return (
      <main style={{ ...styles.page, ...styles.center }}>
        <section style={{ ...styles.card, width: "100%", maxWidth: 460 }}>
          <p style={{ letterSpacing: 4, color: palette.silver, margin: 0 }}>50 & FABULOUS</p>
          <h1 style={{ fontSize: 42, margin: "8px 0 0" }}>Tiffany Trivia</h1>
          <div style={styles.decoLine} />
          <input style={styles.input} placeholder="Enter your name" value={playerName} onChange={(event) => setPlayerName(event.target.value)} />
          <button style={styles.button} onClick={joinGame}>Join Game</button>
        </section>
      </main>
    );
  }

  function QuestionPanel({ large = false }) {
    return (
      <section style={{ ...styles.card, padding: large ? 36 : 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
          <div>
            <p style={{ color: palette.silver, margin: 0, letterSpacing: 3 }}>TIFFANY TRIVIA</p>
            <h1 style={{ margin: "6px 0 0", fontSize: large ? 36 : 26 }}>Question {game.currentIndex + 1} of {questions.length}</h1>
          </div>
          <div style={{ border: `1px solid ${palette.silver}`, borderRadius: 18, padding: "10px 14px", fontWeight: 900, fontSize: large ? 52 : 24, fontFamily: "Arial, sans-serif" }}>
            {timeLeft}s
          </div>
        </div>
        <div style={styles.decoLine} />
        <h2 style={{ fontSize: large ? 62 : 40, lineHeight: 1.15, margin: "24px 0" }}>{currentQuestion.text}</h2>
        <div style={{ display: large ? "grid" : "block", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {currentQuestion.options.map((option, index) => {
            const revealCorrect = game.showAnswer && index === currentQuestion.correctIndex;
            const revealWrong = answered && selected === index && selected !== currentQuestion.correctIndex;
            const background = revealCorrect ? palette.green : revealWrong ? palette.red : styles.option.background;
            const disabled = large || answered || game.showAnswer || timeLeft <= 0;
            return (
              <button
                key={option}
                disabled={disabled}
                onClick={() => submitAnswer(index)}
                style={{ ...styles.option, background, cursor: disabled ? "default" : "pointer", fontSize: large ? 30 : 17, padding: large ? 24 : 16 }}
              >
                <strong>{String.fromCharCode(65 + index)}.</strong> {option}
              </button>
            );
          })}
        </div>
        {(answered || game.showAnswer || timeLeft <= 0) && !large && (
          <div style={{ background: "rgba(255,255,255,0.10)", border: `1px solid ${palette.silver}`, borderRadius: 18, padding: 16, marginTop: 12 }}>
            {answered && <p style={{ fontSize: 18, margin: 0, fontFamily: "Arial, sans-serif" }}>{lastPoints > 0 ? "Correct!" : "Not quite."} <strong>{lastPoints > 0 ? `+${lastPoints}` : lastPoints}</strong> points</p>}
            {timeLeft <= 0 && !answered && <p style={{ fontFamily: "Arial, sans-serif" }}>Time is up.</p>}
            {game.showAnswer && <p style={{ color: palette.silver }}>Answer: <strong style={{ color: "white" }}>{currentQuestion.options[currentQuestion.correctIndex]}</strong></p>}
            {message && <p>{message}</p>}
          </div>
        )}
      </section>
    );
  }

  function Leaderboard({ large = false }) {
    return (
      <section style={styles.card}>
        <h2 style={{ fontSize: large ? 38 : 28, marginTop: 0 }}>Leaderboard</h2>
        <div style={styles.decoLine} />
        {!large && <p style={{ color: palette.silver, fontFamily: "Arial, sans-serif" }}>Your score: <strong style={{ color: "white" }}>{currentPlayer?.score || 0}</strong>{rank ? ` • Rank #${rank}` : ""}</p>}
        {leaderboard.length === 0 ? <p style={{ color: palette.silver }}>Waiting for players...</p> : leaderboard.slice(0, large ? 8 : 20).map((player, index) => (
          <div key={player.id} style={{ display: "flex", justifyContent: "space-between", background: index === 0 ? "linear-gradient(180deg, #f8f8f8, #bdbdbd)" : "rgba(255,255,255,0.10)", color: index === 0 ? "black" : "white", padding: large ? "16px 18px" : "10px 12px", borderRadius: 14, marginBottom: 10, border: "1px solid rgba(255,255,255,0.25)", fontFamily: "Arial, sans-serif", fontSize: large ? 24 : 16 }}>
            <span>{index + 1}. {player.name}</span>
            <strong>{player.score || 0}</strong>
          </div>
        ))}
      </section>
    );
  }

  if (hostMode) {
    return (
      <main style={{ ...styles.page, padding: 28 }}>
        <div style={{ maxWidth: 1400, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20 }}>
            <div>
              <p style={{ color: palette.silver, margin: 0, letterSpacing: 6, fontSize: 18 }}>TIFFANY TRIVIA</p>
              <h1 style={{ fontSize: 58, margin: "8px 0 0" }}>50 & Fabulous</h1>
            </div>
            <button style={{ ...styles.secondaryButton, minWidth: 180 }} onClick={() => setHostMode(false)}>Exit Host Screen</button>
          </div>
          <div style={styles.decoLine} />
          <QuestionPanel large />
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 18, marginTop: 18 }}>
            <Leaderboard large />
            <section style={styles.card}>
              <h2 style={{ marginTop: 0 }}>Host Controls</h2>
              <button style={styles.secondaryButton} onClick={revealAnswer}>Reveal Answer</button>
              <button style={{ ...styles.button, opacity: finished ? 0.5 : 1 }} disabled={finished} onClick={nextQuestion}>Next Question</button>
              <button style={styles.secondaryButton} onClick={resetGame}>Reset Game</button>
            </section>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <div style={{ maxWidth: 1180, margin: "0 auto", display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(300px, 1fr)", gap: 16 }}>
        <QuestionPanel />
        <aside style={{ display: "grid", gap: 16 }}>
          <Leaderboard />
          <section style={styles.card}>
            <h2 style={{ fontSize: 24, marginTop: 0 }}>Admin Controls</h2>
            <p style={{ color: palette.silver, fontFamily: "Arial, sans-serif", fontSize: 14 }}>Host controls question pacing. PIN: 5050</p>
            {!adminMode ? (
              <>
                <input style={styles.input} type="password" placeholder="Admin PIN" value={adminPin} onChange={(event) => setAdminPin(event.target.value)} />
                <button style={styles.button} onClick={() => setAdminMode(adminPin === ADMIN_PIN)}>Unlock Admin</button>
              </>
            ) : (
              <div style={{ display: "grid", gap: 10 }}>
                <button style={styles.secondaryButton} onClick={() => setHostMode(true)}>Open Host Screen</button>
                <button style={styles.secondaryButton} onClick={revealAnswer}>Reveal Answer</button>
                <button style={{ ...styles.button, marginTop: 0, opacity: finished ? 0.5 : 1 }} disabled={finished} onClick={nextQuestion}>Next Question</button>
                <button style={styles.secondaryButton} onClick={resetGame}>Reset Game</button>
              </div>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}