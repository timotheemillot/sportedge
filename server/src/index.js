import cors from "cors";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { all, get, initDatabase, run } from "./db.js";
import { buildMotivation, buildRecommendation, buildSessionFeedback, buildStats } from "./logic.js";

const app = express();
const PORT = 3001;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const logoPath = path.join(__dirname, "..", "..", "sportedge-logo.png.png");

app.use(cors());
app.use(express.json());

app.get("/branding/logo", (request, response) => {
  response.sendFile(logoPath);
});

app.get("/api/profile", async (request, response) => {
  const profile = await get("SELECT id, name, level, goal FROM profile WHERE id = 1");
  response.json({ profile: profile || null });
});

app.post("/api/profile", async (request, response) => {
  const { name, level, goal } = request.body;

  if (!name || !level || !goal) {
    response.status(400).json({ error: "Champs profil manquants." });
    return;
  }

  await run(
    `
      INSERT INTO profile (id, name, level, goal)
      VALUES (1, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        level = excluded.level,
        goal = excluded.goal
    `,
    [name, level, goal]
  );

  response.json({ success: true });
});

app.get("/api/workouts", async (request, response) => {
  const workouts = await all("SELECT id, date, type, duration, feeling, note FROM workouts ORDER BY date DESC, id DESC");
  response.json({ workouts });
});

app.post("/api/workouts", async (request, response) => {
  const { date, type, duration, feeling, note = "" } = request.body;

  if (!date || !type || !duration || !feeling) {
    response.status(400).json({ error: "Champs seance manquants." });
    return;
  }

  const result = await run(
    "INSERT INTO workouts (date, type, duration, feeling, note) VALUES (?, ?, ?, ?, ?)",
    [date, type, duration, feeling, note]
  );

  response.status(201).json({ success: true, id: result.id });
});

app.delete("/api/workouts/:id", async (request, response) => {
  await run("DELETE FROM workouts WHERE id = ?", [request.params.id]);
  response.json({ success: true });
});

app.get("/api/stats", async (request, response) => {
  const workouts = await all("SELECT date, duration FROM workouts");
  response.json({ stats: buildStats(workouts) });
});

app.get("/api/motivation", async (request, response) => {
  const profile = await get("SELECT id, name, level, goal FROM profile WHERE id = 1");
  const workouts = await all("SELECT date, duration, type, feeling FROM workouts");
  const message = buildMotivation(profile, workouts, request.query);
  response.json({ message });
});

app.get("/api/recommendation", async (request, response) => {
  const profile = await get("SELECT id, name, level, goal FROM profile WHERE id = 1");
  const workouts = await all("SELECT date, duration, type, feeling FROM workouts");
  const recommendation = buildRecommendation(profile, workouts, request.query);
  response.json({ recommendation });
});

app.get("/api/session-feedback", async (request, response) => {
  const profile = await get("SELECT id, name, level, goal FROM profile WHERE id = 1");
  const workouts = await all("SELECT date, duration, type, feeling FROM workouts");
  const message = buildSessionFeedback(profile, workouts, request.query);
  response.json({ message });
});

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`SportEdge API running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Erreur de demarrage SportEdge", error);
    process.exit(1);
  });
