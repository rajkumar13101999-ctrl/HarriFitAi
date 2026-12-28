import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Dumbbell,
  Play,
  Search,
  Square,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { WORKOUT_LIBRARY } from '../data/catalog';
import {
  buildCoachingProfile,
  FormCoachingProfile,
  inferCategoryFromName,
} from '../data/formCoaching';
import { fetchWeeklyWorkoutPlan } from '../lib/firestoreService';
import { MuscleCategory } from '../types';
import { ImageWithFallback } from '../components/ImageWithFallback';

const CATEGORIES: ('All' | MuscleCategory)[] = [
  'All',
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Legs',
  'Core',
  'Cardio',
];

interface SelectableExercise {
  key: string;
  name: string;
  category: MuscleCategory | 'Custom';
  equipment: string;
  setsReps: string;
  source: 'library' | 'plan' | 'custom';
}

export function AITrainerPage() {
  const { user, isEmailVerified } = useAuth();
  const [searchParams] = useSearchParams();
  const queryExercise = searchParams.get('exercise');

  const [category, setCategory] = useState<'All' | MuscleCategory>('All');
  const [planExercises, setPlanExercises] = useState<SelectableExercise[]>([]);
  const [customInput, setCustomInput] = useState('');
  const [activeExercise, setActiveExercise] = useState<SelectableExercise>(() => {
    if (queryExercise && queryExercise.trim()) {
      const match = WORKOUT_LIBRARY.find(
        (w) => w.name.toLowerCase() === queryExercise.trim().toLowerCase()
      );
      if (match) {
        return {
          key: match.id,
          name: match.name,
          category: match.category,
          equipment: match.equipment,
          setsReps: `${match.sets} sets × ${match.reps} reps`,
          source: 'library',
        };
      }
      return {
        key: `custom-${queryExercise}`,
        name: queryExercise.trim(),
        category: inferCategoryFromName(queryExercise),
        equipment: 'Custom Equipment',
        setsReps: '3–4 sets × 10–12 reps',
        source: 'custom',
      };
    }
    const first = WORKOUT_LIBRARY.find((w) => w.id === 'lg-3') || WORKOUT_LIBRARY[0];
    return {
      key: first.id,
      name: first.name,
      category: first.category,
      equipment: first.equipment,
      setsReps: `${first.sets} sets × ${first.reps} reps`,
      source: 'library',
    };
  });

  const [formState, setFormState] = useState<'error' | 'good'>('good');
  const [voiceOn, setVoiceOn] = useState(true);
  const [cadenceActive, setCadenceActive] = useState(false);
  const [cadencePhase, setCadencePhase] = useState<string>('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStatus, setCameraStatus] = useState('Camera AI Ready');
  const [reps, setReps] = useState<boolean[]>([true, true, true, true]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cadenceStepRef = useRef(0);

  // Sync active exercise whenever URL query param changes
  useEffect(() => {
    if (!queryExercise || !queryExercise.trim()) return;
    const trimmed = queryExercise.trim();
    const match = WORKOUT_LIBRARY.find(
      (w) => w.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (match) {
      setActiveExercise({
        key: match.id,
        name: match.name,
        category: match.category,
        equipment: match.equipment,
        setsReps: `${match.sets} sets × ${match.reps} reps`,
        source: 'library',
      });
    } else {
      setActiveExercise({
        key: `custom-${trimmed}`,
        name: trimmed,
        category: inferCategoryFromName(trimmed),
        equipment: 'Custom Equipment',
        setsReps: '3–4 sets × 10–12 reps',
        source: 'custom',
      });
    }
    setCadenceActive(false);
    setFormState('good');
    setReps([]);
  }, [queryExercise]);

  // Load any exercises from the user's saved AI Weekly Workout Plan
  useEffect(() => {
    if (!user || !isEmailVerified) return;
    void (async () => {
      try {
        const plan = await fetchWeeklyWorkoutPlan(user.uid);
        if (!plan) return;
        const seen = new Set(WORKOUT_LIBRARY.map((w) => w.name.toLowerCase()));
        const extras: SelectableExercise[] = [];
        for (const day of plan.days) {
          if (day.isRestDay) continue;
          for (const ex of day.exercises) {
            const norm = ex.name.trim().toLowerCase();
            if (!norm || seen.has(norm)) continue;
            seen.add(norm);
            extras.push({
              key: `plan-${norm}`,
              name: ex.name.trim(),
              category: inferCategoryFromName(ex.name),
              equipment: 'From Your AI Plan',
              setsReps: `${ex.sets} sets × ${ex.reps} reps`,
              source: 'plan',
            });
          }
        }
        setPlanExercises(extras);
      } catch {
        // Ignore silently if plan isn't available yet
      }
    })();
  }, [user, isEmailVerified]);

  const allLibraryOptions = useMemo<SelectableExercise[]>(() => {
    const lib: SelectableExercise[] = WORKOUT_LIBRARY.map((w) => ({
      key: w.id,
      name: w.name,
      category: w.category,
      equipment: w.equipment,
      setsReps: `${w.sets} sets × ${w.reps} reps`,
      source: 'library',
    }));
    return [...planExercises, ...lib];
  }, [planExercises]);

  const filteredOptions = useMemo(() => {
    if (category === 'All') return allLibraryOptions;
    return allLibraryOptions.filter((ex) => ex.category === category);
  }, [allLibraryOptions, category]);

  const coaching: FormCoachingProfile = useMemo(
    () =>
      buildCoachingProfile(
        activeExercise.name,
        activeExercise.category,
        activeExercise.equipment,
        activeExercise.setsReps
      ),
    [activeExercise]
  );

  const isGood = formState === 'good';
  const cleanCount = reps.filter(Boolean).length;

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Spoken cadence pacer
  useEffect(() => {
    if (!cadenceActive) {
      setCadencePhase('');
      cadenceStepRef.current = 0;
      return;
    }
    const speak = (text: string) => {
      if (!voiceOn || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 1.0;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore restricted speech environments
      }
    };
    const runTick = () => {
      const idx = cadenceStepRef.current % 3;
      const phrase = coaching.cadenceCues[idx];
      setCadencePhase(phrase);
      speak(phrase);
      if (idx === 2) {
        setReps((prev) => (prev.length >= 12 ? [true] : [...prev, isGood]));
      }
      cadenceStepRef.current += 1;
    };
    runTick();
    const id = window.setInterval(runTick, 2400);
    return () => window.clearInterval(id);
  }, [cadenceActive, coaching.cadenceCues, voiceOn, isGood]);

  function speakCue(text: string) {
    if (!voiceOn || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.0;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore synthesis errors
    }
  }

  async function handleToggleCamera() {
    if (cameraActive) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      setCameraActive(false);
      setCadenceActive(false);
      setCameraStatus('Camera Ready');
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus('Preview Mode Active');
      speakCue(`Preview mode active for ${activeExercise.name}. ${coaching.steps[0]}`);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
      setCameraStatus('Live Camera Active');
      speakCue(`Live camera active for ${activeExercise.name}. ${coaching.steps[0]}`);
    } catch {
      setCameraStatus('Camera Blocked · Preview Mode');
    }
  }

  function selectExercise(ex: SelectableExercise) {
    setActiveExercise(ex);
    setCadenceActive(false);
    setFormState('good');
    setReps([]);
    speakCue(`Switched to ${ex.name}`);
  }

  function handleCustomSubmit(e: FormEvent) {
    e.preventDefault();
    const cleaned = customInput.trim();
    if (!cleaned) return;
    selectExercise({
      key: `custom-${Date.now()}`,
      name: cleaned,
      category: inferCategoryFromName(cleaned),
      equipment: 'Custom Equipment',
      setsReps: '3–4 sets × 10–12 reps',
      source: 'custom',
    });
    setCustomInput('');
  }

  function handleSetForm(next: 'error' | 'good') {
    setFormState(next);
    if (next === 'good') {
      speakCue(`${coaching.goodTitle}. ${coaching.goodSummary}`);
    } else {
      speakCue(`${coaching.warnTitle}. ${coaching.steps[0]}`);
    }
  }

  function handleSpeakAllCues() {
    if (!voiceOn) {
      setVoiceOn(true);
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const text = `Coaching cues for ${activeExercise.name}. Step 1: ${coaching.steps[0]} Step 2: ${coaching.steps[1]} Step 3: ${coaching.steps[2]}`;
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.0;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore synthesis errors
    }
  }

  return (
    <div className="max-w-7xl w-full mx-auto flex flex-col gap-6">
      {/* Header */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-headline text-2xl md:text-3xl font-bold text-navy-brand">
              AI Form Coach (Camera &amp; Voice)
            </h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-brand text-lime-brand font-label text-xs font-semibold whitespace-nowrap">
              {cameraStatus}
            </span>
          </div>
          <p className="font-body text-sm text-light-on-surface-variant">
            Select any workout from our library, your AI weekly plan, or type a custom exercise for
            live camera guidance and spoken coaching cues.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleToggleCamera()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-lime-brand text-on-lime-brand font-label text-sm font-bold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
        >
          {cameraActive ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
          <span>{cameraActive ? 'Stop Camera' : 'Start Live Camera'}</span>
        </button>
      </section>

      {/* Universal Workout Selector Bar */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg font-label text-xs font-semibold cursor-pointer transition-colors ${
                category === cat
                  ? 'bg-navy-brand text-lime-brand'
                  : 'bg-light-surface-container text-navy-brand hover:bg-light-surface-container-high'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-7">
            <label className="block text-xs font-label font-semibold text-navy-brand mb-1">
              Choose Any Workout ({filteredOptions.length} available
              {planExercises.length > 0 ? ', includes your AI plan' : ''})
            </label>
            <select
              value={activeExercise.key}
              onChange={(e) => {
                const chosen = allLibraryOptions.find((o) => o.key === e.target.value);
                if (chosen) selectExercise(chosen);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-light-outline-variant bg-white text-sm font-medium text-navy-brand"
            >
              {activeExercise.source === 'custom' && (
                <option value={activeExercise.key}>
                  Custom: {activeExercise.name}
                </option>
              )}
              {filteredOptions.map((ex) => (
                <option key={ex.key} value={ex.key}>
                  {ex.source === 'plan' ? '★ [AI Plan] ' : `[${ex.category}] `}
                  {ex.name}
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={handleCustomSubmit} className="md:col-span-5 flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-light-outline" />
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Or type any exercise (e.g. Lunges, Plank)..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-light-outline-variant text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={!customInput.trim()}
              className="px-4 py-2.5 rounded-xl bg-navy-brand text-lime-brand font-label text-xs font-bold hover:opacity-90 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              Load
            </button>
          </form>
        </div>
      </section>

      {/* Main Coaching Workspace */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Live Camera Feed OR Exercise Form Blueprint */}
        <div className="lg:col-span-8 bg-navy-brand text-white rounded-2xl overflow-hidden border border-dark-outline-variant flex flex-col justify-between">
          <div className="relative w-full aspect-[16/9] min-h-[300px] bg-dark-surface-container-lowest overflow-hidden">
            {/* Live webcam stream */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
            />

            {/* When camera is off: display the exercise's dedicated studio demonstration image */}
            {!cameraActive && (
              <>
                <ImageWithFallback
                  key={coaching.previewImage}
                  src={coaching.previewImage}
                  alt={`${coaching.exerciseName} proper form demonstration`}
                  fallbackLabel={coaching.exerciseName}
                  className="w-full h-full object-cover object-center opacity-95 transition-opacity duration-200"
                />
                {coaching.isSplitDemo && (
                  <div
                    className="absolute inset-x-0 top-14 sm:top-12 grid grid-cols-2 pointer-events-none px-3"
                    aria-hidden="true"
                  >
                    <div className="flex justify-center">
                      <span className="px-2.5 py-0.5 rounded bg-navy-brand/80 border border-white/15 text-[11px] font-label font-semibold text-white tracking-wide backdrop-blur-sm">
                        {coaching.startLabel || 'Start Position'}
                      </span>
                    </div>
                    <div className="flex justify-center">
                      <span className="px-2.5 py-0.5 rounded bg-navy-brand/80 border border-lime-brand/40 text-[11px] font-label font-semibold text-lime-brand tracking-wide backdrop-blur-sm">
                        {coaching.endLabel || 'End Position'}
                      </span>
                    </div>
                  </div>
                )}
                {coaching.useSquatDemoOverlay ? (
                  <svg
                    viewBox="0 0 800 450"
                    preserveAspectRatio="xMidYMid slice"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    aria-hidden="true"
                  >
                    <line
                      x1="400"
                      y1="142"
                      x2="480"
                      y2="260"
                      stroke={isGood ? '#FF7A00' : '#BA1A1A'}
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    <line
                      x1="480"
                      y1="260"
                      x2="362"
                      y2="238"
                      stroke="#1DA1F2"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    <line
                      x1="362"
                      y1="238"
                      x2="408"
                      y2="376"
                      stroke="#1DA1F2"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    <circle cx="400" cy="142" r="8" fill="#FFFFFF" stroke="#0B0F14" strokeWidth="3" />
                    <circle cx="480" cy="260" r="9" fill={isGood ? '#FF7A00' : '#BA1A1A'} stroke="#FFFFFF" strokeWidth="3" />
                    <circle cx="362" cy="238" r="8" fill="#1DA1F2" stroke="#0B0F14" strokeWidth="3" />
                    <circle cx="408" cy="376" r="7" fill="#1DA1F2" stroke="#0B0F14" strokeWidth="3" />
                  </svg>
                ) : (
                  <>
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-navy-brand/90 via-navy-brand/25 to-transparent pointer-events-none"
                      aria-hidden="true"
                    />
                    <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-end justify-between gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-label font-bold uppercase tracking-wider text-lime-brand">
                          <Dumbbell className="w-3.5 h-3.5 shrink-0" />
                          {coaching.category} &middot; {coaching.movementPattern}
                        </span>
                        <p className="text-xs sm:text-sm text-white/95 font-medium">
                          {coaching.equipment} &middot; {coaching.setsReps}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleToggleCamera()}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-lime-brand text-on-lime-brand font-label text-xs font-bold hover:opacity-90 cursor-pointer whitespace-nowrap"
                        >
                          <Video className="w-3.5 h-3.5" />
                          Turn On Camera
                        </button>
                        <button
                          type="button"
                          onClick={handleSpeakAllCues}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-dark-outline-variant bg-navy-brand/85 backdrop-blur-sm text-white font-label text-xs font-semibold hover:bg-dark-surface-container-high cursor-pointer whitespace-nowrap"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-lime-brand" />
                          Hear Voice Cues
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </>
            )}

            {/* Top HUD Overlay (shown on live camera and all workout previews) */}
            <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-lime-brand text-on-lime-brand font-label text-xs font-bold tabular-nums">
                  {coaching.exerciseName} &middot; {reps.length} reps
                </span>
                {cadencePhase && (
                  <span className="px-3 py-1 rounded-full bg-navy-brand/90 text-lime-brand border border-lime-brand/40 font-mono text-xs">
                    {cadencePhase}
                  </span>
                )}
              </div>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-xs font-semibold ${
                  isGood ? 'bg-success text-white' : 'bg-warning text-on-warning'
                }`}
              >
                {isGood ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                {isGood ? coaching.goodTitle : coaching.warnTitle}
              </span>
            </div>
          </div>

          {/* Bottom Telemetry & Voice Controls */}
          <div className="p-4 sm:p-5 bg-navy-brand border-t border-dark-outline-variant grid grid-cols-2 sm:grid-cols-4 gap-4 items-center">
            <div>
              <span className="font-label text-[11px] text-dark-primary block">
                {coaching.primaryMetricLabel}
              </span>
              <span className="font-mono text-sm sm:text-base font-bold text-lime-brand">
                {isGood ? coaching.primaryGood : coaching.primaryWarn}
              </span>
            </div>
            <div>
              <span className="font-label text-[11px] text-dark-primary block">
                {coaching.secondaryMetricLabel}
              </span>
              <span className="font-mono text-sm sm:text-base font-bold text-white">
                {isGood ? coaching.secondaryGood : coaching.secondaryWarn}
              </span>
            </div>
            <div>
              <span className="font-label text-[11px] text-dark-primary block">Target Tempo</span>
              <span className="font-mono text-sm sm:text-base font-bold text-white tabular-nums">
                {coaching.targetTempo}
              </span>
            </div>
            <div className="flex flex-wrap sm:justify-end gap-2">
              <button
                type="button"
                onClick={() => setVoiceOn((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-dark-surface-container border border-dark-outline-variant text-xs font-label font-semibold hover:bg-dark-surface-container-high cursor-pointer whitespace-nowrap"
              >
                {voiceOn ? (
                  <Volume2 className="w-3.5 h-3.5 text-lime-brand" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-dark-primary" />
                )}
                {voiceOn ? 'Voice: On' : 'Muted'}
              </button>
              <button
                type="button"
                onClick={() => setCadenceActive((a) => !a)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-label font-bold cursor-pointer whitespace-nowrap ${
                  cadenceActive
                    ? 'bg-red-600 text-white'
                    : 'bg-lime-brand text-on-lime-brand hover:opacity-90'
                }`}
              >
                {cadenceActive ? <Square className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current" />}
                {cadenceActive ? 'Stop Pacer' : 'Voice Pacer'}
              </button>
            </div>
          </div>
        </div>

        {/* Right: Exercise-Specific Form Guidance Panel */}
        <aside className="lg:col-span-4 flex flex-col gap-5">
          <article className="bg-light-surface-container-lowest rounded-2xl p-5 border border-light-outline-variant flex flex-col gap-4 flex-1">
            <header className="flex items-start justify-between gap-2">
              <div>
                <span className="font-label text-[11px] font-semibold uppercase tracking-wide text-light-secondary block">
                  {coaching.movementPattern}
                </span>
                <h2 className="font-headline text-xl font-bold text-navy-brand mt-0.5">
                  {isGood ? coaching.goodTitle : coaching.warnTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleSpeakAllCues}
                title="Read coaching steps aloud"
                className="p-2 rounded-lg border border-light-outline-variant hover:bg-light-surface-container text-navy-brand cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </header>

            <div
              className={`p-3.5 rounded-xl flex items-start gap-2.5 text-xs leading-relaxed ${
                isGood
                  ? 'bg-lime-brand/35 text-navy-brand border border-lime-brand'
                  : 'bg-light-error-container text-light-on-error-container'
              }`}
            >
              {isGood ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-light-secondary" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <p>{isGood ? coaching.goodSummary : coaching.warnIssue}</p>
            </div>

            <div className="space-y-2.5">
              <span className="font-label text-xs font-bold uppercase tracking-wide text-navy-brand">
                Form Checklist
              </span>
              <ol className="space-y-2 text-xs text-light-on-surface-variant">
                {coaching.steps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-navy-brand text-lime-brand font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="pt-0.5 leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-auto pt-4 border-t border-light-outline-variant space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSetForm('error')}
                  className={`py-2 px-3 rounded-lg font-label text-xs font-semibold border cursor-pointer ${
                    !isGood
                      ? 'bg-warning text-on-warning border-warning'
                      : 'bg-light-surface-container-low text-navy-brand border-light-outline-variant'
                  }`}
                >
                  Common Mistake
                </button>
                <button
                  type="button"
                  onClick={() => handleSetForm('good')}
                  className={`py-2 px-3 rounded-lg font-label text-xs font-semibold cursor-pointer ${
                    isGood
                      ? 'bg-lime-brand text-on-lime-brand'
                      : 'bg-light-surface-container-low text-navy-brand border border-light-outline-variant'
                  }`}
                >
                  Proper Form
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setReps((prev) => (prev.length >= 12 ? [isGood] : [...prev, isGood]));
                  if (isGood) speakCue(`Clean rep ${Math.min(12, reps.length + 1)}`);
                }}
                className="w-full py-2.5 rounded-xl bg-navy-brand text-lime-brand font-label text-xs font-bold hover:opacity-90 cursor-pointer"
              >
                + Record Rep ({reps.length} logged)
              </button>
            </div>
          </article>

          <article className="bg-light-surface-container-lowest rounded-2xl p-4 border border-light-outline-variant space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-label text-xs font-bold text-navy-brand">Session Reps</span>
              <span className="font-mono text-xs text-light-secondary tabular-nums">
                {cleanCount} / {reps.length} clean
              </span>
            </div>
            {reps.length === 0 ? (
              <p className="text-xs text-light-on-surface-variant">
                Use <strong>Voice Pacer</strong> or <strong>+ Record Rep</strong> to track this set.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {reps.map((clean, idx) => (
                  <span
                    key={`rep-${idx}`}
                    className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-bold tabular-nums ${
                      clean ? 'bg-success text-white' : 'bg-warning text-on-warning'
                    }`}
                  >
                    R{idx + 1} {clean ? '✓' : '⚠'}
                  </span>
                ))}
              </div>
            )}
          </article>
        </aside>
      </section>
    </div>
  );
}
