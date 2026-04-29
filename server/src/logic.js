function normalizeGoal(goal = "") {
  const lowerGoal = goal.toLowerCase();

  if (lowerGoal.includes("poids")) {
    return "perte-poids";
  }

  if (lowerGoal.includes("progress")) {
    return "progression";
  }

  return "bien-etre";
}

function getHistorySignal(workouts = []) {
  const lastSevenDays = workouts.filter((workout) => {
    const diff = Date.now() - new Date(workout.date).getTime();
    return diff <= 7 * 24 * 60 * 60 * 1000;
  });

  return {
    total: workouts.length,
    recent: lastSevenDays.length
  };
}

function buildRecommendation(profile, workouts, context) {
  const level = (profile?.level || "debutant").toLowerCase();
  const goal = normalizeGoal(profile?.goal);
  const minutes = Number(context.availableTime || 20);
  const energy = context.energy || "moyenne";
  const history = getHistorySignal(workouts);

  if (energy === "faible" || minutes <= 15) {
    return {
      title: "Marche active + mobilite",
      description: "Une marche douce suivie d'étirements pour garder l'élan sans vider ton énergie.",
      duration: Math.min(minutes, 15),
      intensity: "Légère",
      reason: "Une petite session suffit à protéger ta régularité aujourd'hui."
    };
  }

  if (goal === "perte-poids" && minutes >= 30) {
    return {
      title: "Circuit renforcement doux",
      description: "3 blocs simples : squats, fentes, gainage, avec un rythme respirable.",
      duration: Math.min(minutes, 30),
      intensity: level.includes("sportif") ? "Modérée +" : "Modérée",
      reason: "On vise une progression stable, sans chercher l'intensité maximale."
    };
  }

  if (goal === "progression" && energy === "haute") {
    return {
      title: "Session technique complete",
      description: "Un bloc plus dynamique pour nourrir tes progrès tout en restant propre et contrôlé.",
      duration: Math.min(minutes, 35),
      intensity: "Soutenue",
      reason: "Ton énergie et ton objectif permettent une séance un peu plus engagée."
    };
  }

  if (history.recent === 0) {
    return {
      title: "Reset de reprise",
      description: "20 minutes faciles pour relancer le mouvement avec confiance.",
      duration: Math.min(minutes, 20),
      intensity: "Légère à modérée",
      reason: "Après une pause, la meilleure relance est simple et réaliste."
    };
  }

  return {
    title: "Renforcement fluide du jour",
    description: "Une séance équilibrée, pensée mobile, pour rester constante sans pression.",
    duration: Math.min(minutes, 25),
    intensity: energy === "haute" ? "Modérée +" : "Modérée",
    reason: "Ton profil indique qu'une routine claire et courte est le bon choix aujourd'hui."
  };
}

function buildMotivation(profile, workouts, context) {
  const history = getHistorySignal(workouts);
  const energy = context.energy || "moyenne";
  const mood = context.mood || "moyen";
  const minutes = Number(context.availableTime || 20);
  const level = (profile?.level || "debutant").toLowerCase();

  if (mood === "difficile") {
    return "Tu n'as pas besoin d'être parfaite aujourd'hui, juste de remettre un peu de mouvement dans ta journée.";
  }

  if (energy === "faible") {
    return "Une session courte suffit aujourd'hui. Le plus important est de garder le lien avec ta routine.";
  }

  if (history.recent >= 3) {
    return "Ta constance prend forme. Chaque séance simple renforce une habitude durable.";
  }

  if (minutes <= 15) {
    return "Même 15 minutes peuvent faire beaucoup pour ton énergie mentale et ton élan.";
  }

  if (level.includes("sportif")) {
    return "Tu peux aller un peu plus loin aujourd'hui, mais toujours avec une exécution calme et propre.";
  }

  return "Aujourd'hui est un bon moment pour une séance simple, utile et vraiment faisable.";
}

function buildStats(workouts = []) {
  const totalMinutes = workouts.reduce((sum, workout) => sum + Number(workout.duration || 0), 0);
  const today = new Date();
  const days = [];

  for (let index = 0; index < 7; index += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - index);
    days.push(date.toISOString().slice(0, 10));
  }

  const uniqueDays = new Set(workouts.map((workout) => workout.date));
  const weeklyDays = days.filter((day) => uniqueDays.has(day)).length;
  const weeklyConsistency = Math.round((weeklyDays / 7) * 100);

  return {
    weeklyConsistency,
    totalWorkouts: workouts.length,
    totalMinutes,
    streakLabel: `${weeklyDays} / 7 jours`
  };
}

function buildSessionFeedback(profile, workouts, context) {
  const history = getHistorySignal(workouts);
  const mood = context.mood || "moyenne";
  const wasRescheduled = context.wasRescheduled === "true";
  const level = (profile?.level || "debutant").toLowerCase();

  if (wasRescheduled) {
    return "Tu as su revenir à ta séance même après l’avoir déplacée. Cette régularité souple est une vraie force.";
  }

  if (mood === "difficile") {
    return "Bravo d’avoir été au bout malgré une journée plus lourde. Tu peux être fier de ce pas pour toi.";
  }

  if (history.recent >= 4) {
    return "Tu construis une très belle continuité. Chaque séance validée renforce ton rythme avec confiance.";
  }

  if (level.includes("sportif")) {
    return "Belle séance. Tu avances avec engagement tout en gardant une énergie propre et maîtrisée.";
  }

  return "Bravo, ta séance est terminée. Tu avances à ton rythme et chaque effort compte vraiment.";
}

export { buildMotivation, buildRecommendation, buildSessionFeedback, buildStats };
