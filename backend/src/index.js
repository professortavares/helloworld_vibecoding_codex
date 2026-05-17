import express from "express";
import cors from "cors";

const app = express();
const port = 3000;

const scores = [];

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/leaderboard", (_req, res) => {
  const leaderboard = [...scores]
    .sort((a, b) => b.score - a.score || a.createdAt - b.createdAt)
    .slice(0, 10)
    .map(({ name, score }) => ({ name, score }));

  res.json(leaderboard);
});

app.post("/score", (req, res) => {
  const { name, score } = req.body ?? {};
  const cleanName = typeof name === "string" ? name.trim().slice(0, 20) : "";
  const cleanScore = Number(score);

  if (!cleanName || !Number.isFinite(cleanScore) || cleanScore < 0) {
    return res.status(400).json({
      error: "Invalid payload. Expected { name: string, score: number }",
    });
  }

  scores.push({
    name: cleanName,
    score: Math.floor(cleanScore),
    createdAt: Date.now(),
  });

  scores.sort((a, b) => b.score - a.score || a.createdAt - b.createdAt);
  scores.length = Math.min(scores.length, 10);

  res.status(201).json({
    message: "Score saved",
  });
});

app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
