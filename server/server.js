const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const SAVE_FILE = path.join(DATA_DIR, "progress.json");

app.use(express.json({ limit: "32kb" }));
app.use(express.static(path.join(__dirname, "..", "public")));

function readProgress() {
  try {
    if (!fs.existsSync(SAVE_FILE)) return {};
    return JSON.parse(fs.readFileSync(SAVE_FILE, "utf8"));
  } catch (error) {
    console.error("Could not read progress:", error.message);
    return {};
  }
}

function writeProgress(data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(SAVE_FILE, JSON.stringify(data, null, 2));
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, game: "Obsidian Commutator" });
});

app.get("/api/progress/:player", (req, res) => {
  const player = String(req.params.player).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
  if (!player) return res.status(400).json({ error: "Invalid player id" });
  const all = readProgress();
  res.json(all[player] || { unlockedLevel: 1, completed: [] });
});

app.post("/api/progress/:player", (req, res) => {
  const player = String(req.params.player).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
  if (!player) return res.status(400).json({ error: "Invalid player id" });

  const unlockedLevel = Math.max(1, Math.min(20, Number(req.body.unlockedLevel) || 1));
  const completed = Array.isArray(req.body.completed)
    ? [...new Set(req.body.completed.map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 20))]
    : [];

  const all = readProgress();
  all[player] = { unlockedLevel, completed };

  try {
    writeProgress(all);
    res.json({ saved: true, progress: all[player] });
  } catch (error) {
    console.error("Could not save progress:", error.message);
    res.status(500).json({ error: "Progress could not be saved" });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Obsidian Commutator running at http://localhost:${PORT}`);
});
