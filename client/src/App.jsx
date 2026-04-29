import { useEffect, useMemo, useState } from "react";
import {
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiLogOut,
  FiSettings,
  FiUser,
  FiX
} from "react-icons/fi";
import { GiBiceps } from "react-icons/gi";

const PROFILE_STORAGE_KEY = "sportedge-local-profile";
const SETTINGS_STORAGE_KEY = "sportedge-settings";
const SCHEDULE_STORAGE_KEY = "sportedge-planning";
const LOADING_MESSAGE = "Chaque petit effort compte, avance à ton rythme et sois fier de chaque pas.";

const onboardingSteps = [
  { id: "goal", title: "Objectif principal" },
  { id: "gender", title: "Genre" },
  { id: "sport", title: "Sport suivi" },
  { id: "level", title: "Niveau" },
  { id: "availability", title: "Disponibilités" },
  { id: "identity", title: "Création du compte" },
  { id: "login", title: "Identifiant" },
  { id: "notifications", title: "Recevez des notifications pour vous motiver !" }
];

const navItems = [
  { id: "planning", label: "Planning", icon: FiCalendar },
  { id: "training", label: "Entraînement", icon: GiBiceps },
  { id: "settings", label: "Paramètres", icon: FiSettings }
];

const moodOptions = [
  { id: "bonne", label: "Bonne journée" },
  { id: "moyenne", label: "Journée moyenne" },
  { id: "difficile", label: "Journée difficile" }
];

const dayLabels = [
  { short: "L", key: "mon", label: "Lundi" },
  { short: "M", key: "tue", label: "Mardi" },
  { short: "M", key: "wed", label: "Mercredi" },
  { short: "J", key: "thu", label: "Jeudi" },
  { short: "V", key: "fri", label: "Vendredi" },
  { short: "S", key: "sat", label: "Samedi" },
  { short: "D", key: "sun", label: "Dimanche" }
];

const emptyProfile = {
  firstName: "",
  lastName: "",
  birthDate: "",
  email: "",
  password: "",
  goalType: "Bien-être mental",
  gender: "Ne souhaite pas répondre",
  sport: "Renforcement musculaire",
  level: "Débutant",
  availability: ["mon", "thu"],
  notifications: true,
  mood: "moyenne"
};

const sessionExercises = {
  douce: [
    { name: "Mobilité douce", mode: "timer", value: 40, rest: 20 },
    { name: "Respiration active", mode: "timer", value: 45, rest: 20 },
    { name: "Gainage léger", mode: "timer", value: 30, rest: 25 }
  ],
  standard: [
    { name: "Squats au poids du corps", mode: "reps", value: 12, rest: 20 },
    { name: "Fentes alternées", mode: "reps", value: 10, rest: 20 },
    { name: "Planche", mode: "timer", value: 35, rest: 25 }
  ],
  soutenue: [
    { name: "Squats pulses", mode: "reps", value: 15, rest: 20 },
    { name: "Pompes inclinées", mode: "reps", value: 12, rest: 20 },
    { name: "Mountain climbers", mode: "timer", value: 35, rest: 25 }
  ]
};

function toIsoDate(date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function parseIsoDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function addDays(date, count) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + count);
  return copy;
}

function startOfWeek(date) {
  const copy = new Date(date);
  const offset = (copy.getDay() + 6) % 7;
  copy.setDate(copy.getDate() - offset);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

function getDayKey(date) {
  return dayLabels[(date.getDay() + 6) % 7].key;
}

function getMonthLabel(date) {
  return date.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
}

function getShortDayLabel(date) {
  return date.toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "");
}

function getDisplayDate(date) {
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
}

function getFullDate(date) {
  return date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
}

function getDaysUntil(dateIso) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = parseIsoDate(dateIso);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

function createPlannedSession(dateIso) {
  return {
    id: `${dateIso}-${Math.random().toString(36).slice(2, 8)}`,
    date: dateIso,
    title: "Séance de renforcement",
    status: "planned"
  };
}

function ensureSchedule(existingSchedule, availability) {
  const next = [...existingSchedule];
  const scheduledDates = new Set(next.filter((item) => item.status !== "done").map((item) => item.date));
  const today = new Date();

  for (let index = 0; index < 45; index += 1) {
    const date = addDays(today, index);
    const dayKey = getDayKey(date);
    const isoDate = toIsoDate(date);

    if (availability.includes(dayKey) && !scheduledDates.has(isoDate)) {
      next.push(createPlannedSession(isoDate));
      scheduledDates.add(isoDate);
    }
  }

  return next.sort((a, b) => a.date.localeCompare(b.date));
}

function getVisibleDays(viewMode, anchorDate) {
  if (viewMode === "week") {
    const start = startOfWeek(anchorDate);
    return Array.from({ length: 7 }, (_, index) => addDays(start, index));
  }

  const monthStart = startOfMonth(anchorDate);
  const monthEnd = endOfMonth(anchorDate);
  const gridStart = startOfWeek(monthStart);
  const totalDays = Math.ceil((monthEnd.getDate() + ((monthStart.getDay() + 6) % 7)) / 7) * 7;
  return Array.from({ length: totalDays }, (_, index) => addDays(gridStart, index));
}

function getSessionForDate(schedule, dateIso) {
  return schedule.find((item) => item.date === dateIso && item.status !== "cancelled") || null;
}

function findNextFreeDate(schedule, startDateIso) {
  let candidate = parseIsoDate(startDateIso);
  let candidateIso = startDateIso;

  while (schedule.some((item) => item.date === candidateIso && item.status === "planned")) {
    candidate = addDays(candidate, 1);
    candidateIso = toIsoDate(candidate);
  }

  return candidateIso;
}

function getWeekLabel(date) {
  const start = startOfWeek(date);
  const end = addDays(start, 6);
  return `${getDisplayDate(start)} au ${getDisplayDate(end)}`;
}

function getTodaySession(schedule) {
  const todayIso = toIsoDate(new Date());
  return schedule.find((item) => item.date === todayIso && item.status === "planned") || null;
}

function getNextSession(schedule) {
  const todayIso = toIsoDate(new Date());
  return schedule.find((item) => item.date >= todayIso && item.status === "planned") || null;
}

function getMissedSession(schedule) {
  const todayIso = toIsoDate(new Date());
  return schedule.find((item) => item.date < todayIso && item.status === "planned") || null;
}

function getSessionCollection(profile, mood) {
  if (mood === "difficile") {
    return sessionExercises.douce;
  }

  if (profile.level === "Sportif" && mood === "bonne") {
    return sessionExercises.soutenue;
  }

  return sessionExercises.standard;
}

function App() {
  const [profile, setProfile] = useState(emptyProfile);
  const [backendProfile, setBackendProfile] = useState(null);
  const [workouts, setWorkouts] = useState([]);
  const [stats, setStats] = useState({
    weeklyConsistency: 0,
    totalWorkouts: 0,
    totalMinutes: 0,
    streakLabel: "0 / 7 jours"
  });
  const [motivation, setMotivation] = useState("");
  const [activeTab, setActiveTab] = useState("planning");
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [viewMode, setViewMode] = useState("week");
  const [calendarAnchor, setCalendarAnchor] = useState(new Date());
  const [schedule, setSchedule] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [sessionMood, setSessionMood] = useState("moyenne");
  const [sessionOpen, setSessionOpen] = useState(false);
  const [checkInDone, setCheckInDone] = useState(false);
  const [showQuitDialog, setShowQuitDialog] = useState(false);
  const [sessionStep, setSessionStep] = useState(0);
  const [timerState, setTimerState] = useState({ phase: "effort", value: 0, running: false });
  const [sessionFinished, setSessionFinished] = useState(false);
  const [sessionFeedback, setSessionFeedback] = useState("");
  const [reprogramSessionId, setReprogramSessionId] = useState(null);
  const [reprogramAnchor, setReprogramAnchor] = useState(new Date());
  const [settings, setSettings] = useState({ notifications: true });

  const currentExercises = useMemo(() => getSessionCollection(profile, sessionMood), [profile, sessionMood]);
  const currentExercise = currentExercises[sessionStep];
  const visibleDays = useMemo(() => getVisibleDays(viewMode, calendarAnchor), [viewMode, calendarAnchor]);
  const nextSession = useMemo(() => getNextSession(schedule), [schedule]);
  const todaySession = useMemo(() => getTodaySession(schedule), [schedule]);
  const missedSession = useMemo(() => getMissedSession(schedule), [schedule]);
  const reprogramTarget = useMemo(() => schedule.find((item) => item.id === reprogramSessionId) || null, [schedule, reprogramSessionId]);
  const reprogramDays = useMemo(() => getVisibleDays("week", reprogramAnchor), [reprogramAnchor]);

  useEffect(() => {
    const savedProfile = localStorage.getItem(PROFILE_STORAGE_KEY);
    const savedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
    const savedSchedule = localStorage.getItem(SCHEDULE_STORAGE_KEY);

    if (savedProfile) {
      const parsedProfile = JSON.parse(savedProfile);
      setProfile((current) => ({ ...current, ...parsedProfile }));
      setSessionMood(parsedProfile.mood || "moyenne");
      setOnboardingDone(Boolean(parsedProfile.firstName));
    }

    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }

    if (savedSchedule) {
      setSchedule(JSON.parse(savedSchedule));
    }

    loadAppData();
  }, []);

  useEffect(() => {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    const mergedSchedule = ensureSchedule(schedule, profile.availability);
    const changed = JSON.stringify(mergedSchedule) !== JSON.stringify(schedule);

    if (changed) {
      setSchedule(mergedSchedule);
      localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(mergedSchedule));
    }
  }, [profile.availability]);

  useEffect(() => {
    localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(schedule));
  }, [schedule]);

  useEffect(() => {
    if (!timerState.running || !checkInDone || sessionFinished || !currentExercise || currentExercise.mode !== "timer") {
      return undefined;
    }

    const interval = window.setInterval(() => {
      setTimerState((current) => {
        if (current.value > 1) {
          return { ...current, value: current.value - 1 };
        }

        if (current.phase === "effort") {
          return { phase: "repos", value: currentExercise.rest, running: true };
        }

        const isLast = sessionStep >= currentExercises.length - 1;

        if (isLast) {
          setSessionFinished(true);
          return { phase: "terminé", value: 0, running: false };
        }

        const nextIndex = sessionStep + 1;
        const nextExercise = currentExercises[nextIndex];
        setSessionStep(nextIndex);
        return {
          phase: "effort",
          value: nextExercise.mode === "timer" ? nextExercise.value : nextExercise.value,
          running: nextExercise.mode === "timer"
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [checkInDone, currentExercise, currentExercises, sessionFinished, sessionStep, timerState.running]);

  useEffect(() => {
    if (onboardingDone) {
      loadAppData({ ...profile, mood: sessionMood });
    }
  }, [onboardingDone, profile.level, sessionMood]);

  useEffect(() => {
    if (!sessionFinished || !sessionOpen) {
      return;
    }

    const targetSession = todaySession || nextSession;
    loadSessionFeedback(Boolean(targetSession?.wasRescheduled));
  }, [sessionFinished, sessionOpen, todaySession, nextSession]);

  async function loadAppData(profileOverride) {
    setLoading(true);

    try {
      const localProfile = profileOverride || JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || "null") || emptyProfile;
      const params = new URLSearchParams({
        mood: localProfile.mood || "moyenne"
      });

      const [profileRes, workoutsRes, statsRes, motivationRes] = await Promise.all([
        fetch("/api/profile"),
        fetch("/api/workouts"),
        fetch("/api/stats"),
        fetch(`/api/motivation?${params.toString()}`)
      ]);

      const [profileData, workoutsData, statsData, motivationData] = await Promise.all([
        profileRes.json(),
        workoutsRes.json(),
        statsRes.json(),
        motivationRes.json()
      ]);

      setBackendProfile(profileData.profile);
      setWorkouts(workoutsData.workouts);
      setStats(statsData.stats);
      setMotivation(motivationData.message);
    } catch (error) {
      console.error("Impossible de charger SportEdge", error);
    } finally {
      setLoading(false);
    }
  }

  async function saveProfileToApi() {
    await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: profile.firstName,
        level: profile.level,
        goal: profile.goalType
      })
    });
  }

  async function finishOnboarding() {
    setIsCreatingAccount(true);
    await saveProfileToApi();
    await new Promise((resolve) => window.setTimeout(resolve, 1800));
    setOnboardingDone(true);
    setBackendProfile({
      name: profile.firstName,
      level: profile.level,
      goal: profile.goalType
    });
    setSettings({ notifications: profile.notifications });
    await loadAppData({ ...profile, mood: sessionMood });
    setIsCreatingAccount(false);
  }

  async function updateProfileAndSettings() {
    await saveProfileToApi();
    setSettings({ notifications: profile.notifications });
    await loadAppData({ ...profile, mood: sessionMood });
  }

  function updateProfileField(key, value) {
    setProfile((current) => ({ ...current, [key]: value }));
  }

  function toggleAvailability(dayKey) {
    setProfile((current) => {
      const exists = current.availability.includes(dayKey);
      const nextAvailability = exists ? current.availability.filter((item) => item !== dayKey) : [...current.availability, dayKey];
      return {
        ...current,
        availability: nextAvailability.length ? nextAvailability : [dayKey]
      };
    });
  }

  function goToNextStep() {
    const isLastStep = currentStep >= onboardingSteps.length - 1;
    if (isLastStep) {
      finishOnboarding();
      return;
    }

    setCurrentStep((value) => value + 1);
  }

  function goToPreviousStep() {
    setCurrentStep((value) => Math.max(0, value - 1));
  }

  function updateScheduleForDate(dateIso, action) {
    setSchedule((current) => {
      const existing = current.find((item) => item.date === dateIso);
      let next = [...current];

      if (action === "plan" && !existing) {
        next.push(createPlannedSession(dateIso));
      }

      if (action === "report" && existing) {
        const nextDate = findNextFreeDate(next.filter((item) => item.id !== existing.id), toIsoDate(addDays(parseIsoDate(dateIso), 1)));
        next = next.filter((item) => item.id !== existing.id);
        next.push({ ...existing, date: nextDate, status: "planned" });
      }

      if (action === "cancel" && existing) {
        next = next.filter((item) => item.id !== existing.id);
      }

      if (action === "done" && existing) {
        next = next.map((item) => (item.id === existing.id ? { ...item, status: "done" } : item));
      }

      return next.sort((a, b) => a.date.localeCompare(b.date));
    });
  }

  function moveSessionToDate(sessionId, nextDateIso) {
    setSchedule((current) => {
      const next = current.map((item) => {
        if (item.id !== sessionId) {
          return item;
        }

        return {
          ...item,
          date: nextDateIso,
          status: "planned",
          wasRescheduled: true
        };
      });

      return next.sort((a, b) => a.date.localeCompare(b.date));
    });
  }

  function openPlanner(dateIso) {
    setSelectedDate(dateIso);
  }

  function closePlanner() {
    setSelectedDate(null);
  }

  function shiftCalendar(direction) {
    setCalendarAnchor((current) => {
      if (viewMode === "week") {
        return addDays(current, direction * 7);
      }

      return new Date(current.getFullYear(), current.getMonth() + direction, 1);
    });
  }

  function startTraining() {
    setActiveTab("training");
    setSessionOpen(false);
    setCheckInDone(false);
    setShowQuitDialog(false);
    setSessionFinished(false);
    setSessionFeedback("");
    setSessionStep(0);
    setTimerState({ phase: "effort", value: 0, running: false });
  }

  function beginSessionWithMood(mood) {
    const firstExercise = getSessionCollection(profile, mood)[0];
    setSessionMood(mood);
    setProfile((current) => ({ ...current, mood }));
    setSessionOpen(true);
    setCheckInDone(true);
    setSessionFinished(false);
    setSessionFeedback("");
    setSessionStep(0);
    setTimerState({
      phase: "effort",
      value: firstExercise.value,
      running: firstExercise.mode === "timer"
    });
  }

  function handleExerciseAction() {
    if (!currentExercise || sessionFinished) {
      return;
    }

    if (currentExercise.mode === "reps" && timerState.phase === "effort") {
      setTimerState({
        phase: "repos",
        value: currentExercise.rest,
        running: true
      });
      return;
    }

    if (timerState.phase === "effort" && currentExercise.mode === "timer") {
      setTimerState({
        phase: "repos",
        value: currentExercise.rest,
        running: true
      });
      return;
    }

    const isLast = sessionStep >= currentExercises.length - 1;

    if (isLast) {
      setSessionFinished(true);
      setTimerState({ phase: "terminé", value: 0, running: false });
      return;
    }

    const nextIndex = sessionStep + 1;
    const nextExercise = currentExercises[nextIndex];
    setSessionStep(nextIndex);
    setTimerState({
      phase: "effort",
      value: nextExercise.value,
      running: nextExercise.mode === "timer"
    });
  }

  function skipExercise() {
    if (sessionFinished) {
      return;
    }

    const isLast = sessionStep >= currentExercises.length - 1;

    if (isLast) {
      setSessionFinished(true);
      setTimerState({ phase: "terminé", value: 0, running: false });
      return;
    }

    const nextIndex = sessionStep + 1;
    const nextExercise = currentExercises[nextIndex];
    setSessionStep(nextIndex);
    setTimerState({
      phase: "effort",
      value: nextExercise.value,
      running: nextExercise.mode === "timer"
    });
  }

  async function completeSession() {
    const duration = currentExercises.reduce((total, exercise) => total + exercise.rest + (exercise.mode === "timer" ? exercise.value : 45), 0);

    await fetch("/api/workouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "Séance guidée",
        duration: Math.max(1, Math.round(duration / 60)),
        date: toIsoDate(new Date()),
        feeling: sessionMood === "bonne" ? "Très bien" : sessionMood === "moyenne" ? "Bien" : "Apaisé",
        note: "Séance complétée dans SportEdge"
      })
    });

    const targetSession = todaySession || nextSession;
    if (targetSession) {
      updateScheduleForDate(targetSession.date, "done");
    }

    setSessionOpen(false);
    setCheckInDone(false);
    setSessionFinished(false);
    setSessionFeedback("");
    await loadAppData({ ...profile, mood: sessionMood });
  }

  async function loadSessionFeedback(wasRescheduled) {
    try {
      const params = new URLSearchParams({
        mood: sessionMood,
        wasRescheduled: wasRescheduled ? "true" : "false"
      });
      const response = await fetch(`/api/session-feedback?${params.toString()}`);
      const data = await response.json();
      setSessionFeedback(data.message);
    } catch (error) {
      console.error("Impossible de charger le message de fin de séance", error);
      setSessionFeedback("Bravo, ta séance est terminée. Continue à avancer à ton rythme.");
    }
  }

  function reprogramSession() {
    const target = todaySession || nextSession || missedSession;
    if (!target) {
      return;
    }

    setReprogramSessionId(target.id);
    setReprogramAnchor(parseIsoDate(target.date));
  }

  function closeReprogramPopup() {
    setReprogramSessionId(null);
  }

  function shiftReprogramWeek(direction) {
    setReprogramAnchor((current) => addDays(current, direction * 7));
  }

  function chooseReprogramDate(dateIso) {
    if (!reprogramTarget) {
      return;
    }

    moveSessionToDate(reprogramTarget.id, dateIso);
    closeReprogramPopup();
  }

  function logout() {
    localStorage.removeItem(PROFILE_STORAGE_KEY);
    localStorage.removeItem(SETTINGS_STORAGE_KEY);
    localStorage.removeItem(SCHEDULE_STORAGE_KEY);
    setProfile(emptyProfile);
    setSettings({ notifications: true });
    setSchedule([]);
    setCurrentStep(0);
    setOnboardingDone(false);
    setActiveTab("planning");
  }

  const welcomeName = backendProfile?.name || profile.firstName || "toi";
  const selectedSession = selectedDate ? getSessionForDate(schedule, selectedDate) : null;
  const daysUntilNext = nextSession ? getDaysUntil(nextSession.date) : null;
  const trainingHeadline =
    todaySession || (nextSession && daysUntilNext === 0)
      ? "Ta séance est aujourd'hui"
      : nextSession
        ? `Ta séance est dans ${daysUntilNext} jour${daysUntilNext > 1 ? "s" : ""}`
        : "Aucune séance programmée pour le moment";
  const canReprogram = Boolean(todaySession || nextSession || missedSession);
  const sessionActionLabel = todaySession ? "Faire la séance du jour" : nextSession ? "Voir ma prochaine séance" : "Ouvrir l'entraînement";
  const exerciseActionLabel =
    timerState.phase === "repos" ? "Passer au suivant" : currentExercise?.mode === "reps" ? "J'ai fini mes répétitions" : "Valider";

  if (isCreatingAccount) {
    return (
      <div className="app-shell loading-screen">
        <div className="phone-frame loading-card">
          <div className="logo-badge large">
            <img src="/branding/logo" alt="SportEdge" />
          </div>
          <p className="eyebrow">Ton coach IA</p>
          <h1>{LOADING_MESSAGE}</h1>
          <div className="loading-bar">
            <span />
          </div>
        </div>
      </div>
    );
  }

  if (!onboardingDone) {
    return (
      <div className="app-shell onboarding-shell">
        <div className="phone-frame">
          <header className="hero slider-hero">
            <div className="logo-badge">
              <img src="/branding/logo" alt="SportEdge" />
            </div>
            <div className="hero-copy">
              <p className="eyebrow">SportEdge</p>
              <h1>Adaptons ton programme à ton rythme du quotidien</h1>
            </div>
          </header>

          <section className="panel slider-panel">
            <div className="slider-progress">
              <span style={{ width: `${((currentStep + 1) / onboardingSteps.length) * 100}%` }} />
            </div>
            <p className="slider-step-count">
              Étape {currentStep + 1} sur {onboardingSteps.length}
            </p>

            <div className="slider-step">
              {currentStep > 0 ? (
                <button className="back-button" type="button" onClick={goToPreviousStep}>
                  <FiChevronLeft />
                </button>
              ) : null}

              {currentStep === 0 ? (
                <>
                  <h2>Objectif principal</h2>
                  <div className="choice-list">
                    {["Bien-être mental", "Perte de poids", "Progression personnelle"].map((option) => (
                      <button
                        key={option}
                        type="button"
                        className={profile.goalType === option ? "choice-card active" : "choice-card"}
                        onClick={() => updateProfileField("goalType", option)}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </>
              ) : null}

              {currentStep === 1 ? (
                <>
                  <h2>Genre</h2>
                  <div className="choice-list">
                    {["Homme", "Femme", "Ne souhaite pas répondre"].map((option) => (
                      <button
                        key={option}
                        type="button"
                        className={profile.gender === option ? "choice-card active" : "choice-card"}
                        onClick={() => updateProfileField("gender", option)}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </>
              ) : null}

              {currentStep === 2 ? (
                <>
                  <h2>Sport suivi</h2>
                  <button type="button" className="choice-card active static-card">
                    Renforcement musculaire
                  </button>
                </>
              ) : null}

              {currentStep === 3 ? (
                <>
                  <h2>Niveau</h2>
                  <div className="choice-list">
                    {["Débutant", "Intermédiaire", "Sportif"].map((option) => (
                      <button
                        key={option}
                        type="button"
                        className={profile.level === option ? "choice-card active" : "choice-card"}
                        onClick={() => updateProfileField("level", option)}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </>
              ) : null}

              {currentStep === 4 ? (
                <>
                  <h2>Disponibilités</h2>
                  <p className="helper-text">Choisis les jours où tu aimerais bouger. On préparera ton planning autour de ces repères.</p>
                  <div className="availability-grid">
                    {dayLabels.map((day) => (
                      <button
                        key={day.key}
                        type="button"
                        className={profile.availability.includes(day.key) ? "day-pill active" : "day-pill"}
                        onClick={() => toggleAvailability(day.key)}
                      >
                        <span>{day.short}</span>
                        <small>{day.label}</small>
                      </button>
                    ))}
                  </div>
                </>
              ) : null}

              {currentStep === 5 ? (
                <>
                  <h2>Création du compte</h2>
                  <div className="form-stack">
                    <label>
                      Prénom
                      <input value={profile.firstName} onChange={(event) => updateProfileField("firstName", event.target.value)} />
                    </label>
                    <label>
                      Nom
                      <input value={profile.lastName} onChange={(event) => updateProfileField("lastName", event.target.value)} />
                    </label>
                    <label>
                      Date de naissance
                      <input type="date" value={profile.birthDate} onChange={(event) => updateProfileField("birthDate", event.target.value)} />
                    </label>
                  </div>
                </>
              ) : null}

              {currentStep === 6 ? (
                <>
                  <h2>Identifiant</h2>
                  <div className="form-stack">
                    <label>
                      Adresse mail
                      <input type="email" value={profile.email} onChange={(event) => updateProfileField("email", event.target.value)} />
                    </label>
                    <label>
                      Mot de passe
                      <input type="password" value={profile.password} onChange={(event) => updateProfileField("password", event.target.value)} />
                    </label>
                  </div>
                </>
              ) : null}

              {currentStep === 7 ? (
                <>
                  <h2>Recevez des notifications pour vous motiver !</h2>
                  <div className="choice-list">
                    {[
                      { label: "Oui", value: true },
                      { label: "Non", value: false }
                    ].map((option) => (
                      <button
                        key={option.label}
                        type="button"
                        className={profile.notifications === option.value ? "choice-card active" : "choice-card"}
                        onClick={() => updateProfileField("notifications", option.value)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </>
              ) : null}
            </div>

            <button className="primary-button icon-button" type="button" onClick={goToNextStep}>
              {currentStep === onboardingSteps.length - 1 ? "Créer mon compte" : "Suivant"}
              <FiArrowRight />
            </button>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell app-background">
      <div className="phone-frame app-frame">
        <header className="topbar app-topbar">
          <div className="brand-inline">
            <div className="logo-badge small">
              <img src="/branding/logo" alt="SportEdge" />
            </div>
            <div>
              <p className="eyebrow">SportEdge</p>
              <strong>Bonjour {welcomeName}</strong>
            </div>
          </div>
        </header>

        {loading ? <div className="panel">Chargement de ton espace...</div> : null}

        <main className="main-content mobile-main">
          {activeTab === "planning" ? (
            <section className="stack-lg">
              <article className="hero-card planner-hero">
                <p className="eyebrow">Coach IA</p>
                <h1>{motivation}</h1>
              </article>

              <article className="panel planner-panel">
                <div className="planner-header">
                  <div className="view-switch">
                    <button
                      type="button"
                      className={viewMode === "week" ? "switch-button active" : "switch-button"}
                      onClick={() => setViewMode("week")}
                    >
                      Semaine
                    </button>
                    <button
                      type="button"
                      className={viewMode === "month" ? "switch-button active" : "switch-button"}
                      onClick={() => setViewMode("month")}
                    >
                      Mois
                    </button>
                  </div>
                  <div className="planner-nav">
                    <button type="button" className="icon-square" onClick={() => shiftCalendar(-1)}>
                      <FiChevronLeft />
                    </button>
                    <strong>{getMonthLabel(calendarAnchor)}</strong>
                    <button type="button" className="icon-square" onClick={() => shiftCalendar(1)}>
                      <FiChevronRight />
                    </button>
                  </div>
                </div>

                <div className={viewMode === "week" ? "calendar-grid week" : "calendar-grid month"}>
                  {visibleDays.map((date) => {
                    const dateIso = toIsoDate(date);
                    const session = getSessionForDate(schedule, dateIso);
                    const isToday = dateIso === toIsoDate(new Date());
                    const isCurrentMonth = date.getMonth() === calendarAnchor.getMonth();

                    return (
                      <button
                        key={dateIso}
                        type="button"
                        className={[
                          "calendar-day",
                          isToday ? "today" : "",
                          session ? `status-${session.status}` : "",
                          isCurrentMonth ? "" : "outside"
                        ].join(" ").trim()}
                        onClick={() => openPlanner(dateIso)}
                      >
                        <span className="calendar-day-label">{getShortDayLabel(date)}</span>
                        <strong>{date.getDate()}</strong>
                        {session ? (
                          <span className="calendar-status">
                            {session.status === "done" ? <FiCheckCircle /> : <FiClock />}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                <div className="calendar-legend" aria-label="Légende du planning">
                  <span>
                    <i className="legend-dot planned" />
                    Prévue
                  </span>
                  <span>
                    <i className="legend-dot done" />
                    Faite
                  </span>
                  <span>
                    <i className="legend-dot today" />
                    Aujourd'hui
                  </span>
                </div>

                <div className="planner-cta-row">
                  <button className="primary-button" type="button" onClick={startTraining}>
                    {sessionActionLabel}
                  </button>
                  <button className="ghost-button full-width" type="button" onClick={reprogramSession} disabled={!canReprogram}>
                    Reporter ma séance
                  </button>
                </div>
              </article>
            </section>
          ) : null}

          {activeTab === "training" ? (
            <section className="stack-lg">
              <article className="hero-card training-intro">
                <p className="eyebrow">Entraînement</p>
                <h1>{trainingHeadline}</h1>
                {missedSession && !todaySession ? (
                  <p>T’inquiète pas, on se revoit une prochaine fois. Tu peux reprogrammer ta séance quand tu veux.</p>
                ) : (
                  <p>Une séance simple et claire t’attend. On avance à ton rythme.</p>
                )}
                <div className="planner-cta-row">
                  <button className="primary-button" type="button" onClick={startTraining}>
                    Commencer
                  </button>
                  <button className="ghost-button full-width" type="button" onClick={reprogramSession} disabled={!canReprogram}>
                    Reprogrammer
                  </button>
                </div>
              </article>

              <article className="panel stack-md training-checkin">
                <p className="eyebrow">Check-in</p>
                <h2>Comment s&apos;est passée ta journée ?</h2>
                <p>Choisis ton énergie du moment, la séance s&apos;adapte sans pression.</p>
                <div className="choice-list compact">
                  {moodOptions.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={sessionMood === option.id ? "choice-card active" : "choice-card"}
                      onClick={() => beginSessionWithMood(option.id)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </article>

              {!nextSession && !todaySession ? (
                <article className="panel stack-sm">
                  <h3>Programmer mon prochain entraînement</h3>
                  <p>Choisis un jour dans le planning pour ajouter ta prochaine séance.</p>
                </article>
              ) : null}
            </section>
          ) : null}

          {activeTab === "settings" ? (
            <section className="stack-lg">
              <article className="panel stack-md">
                <div className="section-heading">
                  <span>
                    <FiUser />
                  </span>
                  <div>
                    <h2>Profil et paramètres</h2>
                    <p>Ton espace personnel, simple et modifiable.</p>
                  </div>
                </div>

                <label>
                  Prénom
                  <input value={profile.firstName} onChange={(event) => updateProfileField("firstName", event.target.value)} />
                </label>
                <label>
                  Nom
                  <input value={profile.lastName} onChange={(event) => updateProfileField("lastName", event.target.value)} />
                </label>
                <label>
                  Adresse mail
                  <input type="email" value={profile.email} onChange={(event) => updateProfileField("email", event.target.value)} />
                </label>
                <label>
                  Date de naissance
                  <input type="date" value={profile.birthDate} onChange={(event) => updateProfileField("birthDate", event.target.value)} />
                </label>
                <label>
                  Niveau
                  <select value={profile.level} onChange={(event) => updateProfileField("level", event.target.value)}>
                    <option>Débutant</option>
                    <option>Intermédiaire</option>
                    <option>Sportif</option>
                  </select>
                </label>

                <div className="notification-card">
                  <div>
                    <h3>Notifications</h3>
                    <p>Recevez des rappels doux pour garder votre élan.</p>
                  </div>
                  <div className="toggle-row">
                    <button
                      type="button"
                      className={profile.notifications ? "toggle active" : "toggle"}
                      onClick={() => updateProfileField("notifications", true)}
                    >
                      Oui
                    </button>
                    <button
                      type="button"
                      className={!profile.notifications ? "toggle active" : "toggle"}
                      onClick={() => updateProfileField("notifications", false)}
                    >
                      Non
                    </button>
                  </div>
                </div>

                <button className="primary-button" type="button" onClick={updateProfileAndSettings}>
                  Enregistrer mes modifications
                </button>
                <button className="logout-button" type="button" onClick={logout}>
                  <FiLogOut />
                  Déconnexion
                </button>
              </article>
            </section>
          ) : null}
        </main>

        <nav className="bottom-nav icon-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={activeTab === item.id ? "nav-item active" : "nav-item"}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {selectedDate ? (
        <div className="overlay">
          <div className="sheet-card">
            <div className="sheet-header">
              <div>
                <p className="eyebrow">Planning</p>
                <h3>{getFullDate(parseIsoDate(selectedDate))}</h3>
              </div>
              <button className="icon-square" type="button" onClick={closePlanner}>
                <FiX />
              </button>
            </div>
            <p>
              {selectedSession
                ? selectedSession.status === "done"
                  ? "Cette séance est validée."
                  : "Une séance est prévue ce jour-là."
                : "Aucune séance n’est encore planifiée."}
            </p>
            <div className="sheet-actions">
              {!selectedSession ? (
                <button
                  className="primary-button"
                  type="button"
                  onClick={() => {
                    updateScheduleForDate(selectedDate, "plan");
                    closePlanner();
                  }}
                >
                  Ajouter une séance
                </button>
              ) : null}
              {selectedSession?.status === "planned" ? (
                <>
                  <button
                    className="primary-button"
                    type="button"
                    onClick={() => {
                      updateScheduleForDate(selectedDate, "report");
                      closePlanner();
                    }}
                  >
                    Reprogrammer au lendemain
                  </button>
                  <button
                    className="ghost-button full-width"
                    type="button"
                    onClick={() => {
                      updateScheduleForDate(selectedDate, "cancel");
                      closePlanner();
                    }}
                  >
                    Retirer cette séance
                  </button>
                </>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {sessionOpen ? (
        <div className="overlay session-overlay">
          <div className="session-fullscreen">
            <button className="close-session" type="button" onClick={() => setShowQuitDialog(true)}>
              <FiX />
            </button>

            {!sessionFinished ? (
              <>
                <div className="session-stage">
                  <div className="session-visual large-visual">
                    <div className="figure-head" />
                    <div className="figure-body" />
                    <div className="figure-arms" />
                    <div className="figure-legs" />
                  </div>

                  <div className="session-meta">
                    <p className="eyebrow">Exercice {sessionStep + 1}</p>
                    <span>{sessionStep + 1}/{currentExercises.length}</span>
                  </div>
                  <div className="session-progress" aria-hidden="true">
                    <span style={{ width: `${((sessionStep + 1) / currentExercises.length) * 100}%` }} />
                  </div>
                  <h2>{currentExercise.name}</h2>
                  <div className="timer-ring large-ring">
                    <strong>{currentExercise.mode === "timer" || timerState.phase === "repos" ? timerState.value : currentExercise.value}</strong>
                    <span>
                      {timerState.phase === "repos"
                        ? "Secondes de repos"
                        : currentExercise.mode === "timer"
                          ? "Secondes"
                          : "Répétitions"}
                    </span>
                  </div>
                </div>

                <div className="session-actions fixed">
                  <button className="ghost-button wide" type="button" onClick={skipExercise}>
                    Passer
                  </button>
                  <button className="primary-button wide" type="button" onClick={handleExerciseAction}>
                    {exerciseActionLabel}
                  </button>
                </div>
              </>
            ) : (
              <div className="session-stage finished">
                <p className="eyebrow">Bravo</p>
                <h2>Ta séance est terminée.</h2>
                <p className="session-feedback">{sessionFeedback}</p>
                <p>
                  {nextSession ? `Prochaine séance prévue le ${getDisplayDate(parseIsoDate(nextSession.date))}.` : "Programme ta prochaine séance quand tu le souhaites."}
                </p>
                <button className="primary-button" type="button" onClick={completeSession}>
                  Retour à l’entraînement
                </button>
              </div>
            )}

            {showQuitDialog ? (
              <div className="quit-dialog">
                <h3>Voulez-vous quitter votre séance ?</h3>
                <div className="sheet-actions">
                  <button className="primary-button" type="button" onClick={() => setShowQuitDialog(false)}>
                    Continuer
                  </button>
                  <button
                    className="ghost-button full-width"
                    type="button"
                    onClick={() => {
                      setShowQuitDialog(false);
                      setSessionOpen(false);
                      setCheckInDone(false);
                      setSessionFinished(false);
                      setSessionFeedback("");
                    }}
                  >
                    Quitter
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {reprogramTarget ? (
        <div className="overlay">
          <div className="sheet-card reprogram-card">
            <div className="sheet-header">
              <div>
                <p className="eyebrow">Reprogrammation</p>
                <h3>Choisis un nouveau jour</h3>
              </div>
              <button className="icon-square" type="button" onClick={closeReprogramPopup}>
                <FiX />
              </button>
            </div>
            <p>Ta séance actuelle est prévue le {getDisplayDate(parseIsoDate(reprogramTarget.date))}.</p>
            <div className="planner-nav reprogram-nav">
              <button type="button" className="icon-square" onClick={() => shiftReprogramWeek(-1)}>
                <FiChevronLeft />
              </button>
              <strong>{getWeekLabel(reprogramAnchor)}</strong>
              <button type="button" className="icon-square" onClick={() => shiftReprogramWeek(1)}>
                <FiChevronRight />
              </button>
            </div>
            <div className="calendar-grid reprogram-week">
              {reprogramDays.map((date) => {
                const dateIso = toIsoDate(date);
                const sessionForDay = getSessionForDate(schedule, dateIso);
                const isTargetDay = dateIso === reprogramTarget.date;
                const isBlocked = sessionForDay && sessionForDay.id !== reprogramTarget.id && sessionForDay.status === "planned";

                return (
                  <button
                    key={dateIso}
                    type="button"
                    className={[
                      "calendar-day",
                      "reprogram-day",
                      dateIso === toIsoDate(new Date()) ? "today" : "",
                      isTargetDay ? "status-planned" : "",
                      isBlocked ? "blocked" : ""
                    ].join(" ").trim()}
                    disabled={isBlocked}
                    onClick={() => chooseReprogramDate(dateIso)}
                  >
                    <span className="calendar-day-label">{getShortDayLabel(date)}</span>
                    <strong>{date.getDate()}</strong>
                    <small>{isBlocked ? "Déjà pris" : isTargetDay ? "Actuel" : "Choisir"}</small>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default App;
