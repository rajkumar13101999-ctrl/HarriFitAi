import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ASSETS } from '../data/catalog';
import { ExerciseFormId } from '../types';
import { ImageWithFallback } from '../components/ImageWithFallback';

interface ExerciseConfig {
  label: string;
  targetTempo: string;
  kneeWarn: string;
  kneeGood: string;
  torsoWarn: string;
  torsoGood: string;
  hipLabelWarn: string;
  hipLabelGood: string;
  warnTitle: string;
  warnIssue: string;
  goodTitle: string;
  goodSummary: string;
  steps: string[];
}

const EXERCISE_CONFIGS: Record<ExerciseFormId, ExerciseConfig> = {
  squat: {
    label: 'Barbell Squat',
    targetTempo: '2-1-1 s',
    kneeWarn: '92°',
    kneeGood: '88°',
    torsoWarn: '42° (Target 55°)',
    torsoGood: '56° (Optimal)',
    hipLabelWarn: 'Hip 108°',
    hipLabelGood: 'Hip 90°',
    warnTitle: 'Fix Forward Lean',
    warnIssue:
      'Your torso is pitching forward past 45°, shifting load onto your lower back instead of your quads.',
    goodTitle: 'Form Locked In',
    goodSummary:
      'Spine neutral, knees tracking over toes, and full parallel hip depth achieved.',
    steps: [
      'Lift your chest and brace your core before descending.',
      'Keep weight centered over mid-foot and heels.',
      'Drop hips 2 inches deeper until thighs are parallel.',
    ],
  },
  pushup: {
    label: 'Push-Up',
    targetTempo: '2-1-1 s',
    kneeWarn: '148°',
    kneeGood: '176°',
    torsoWarn: '18° sag',
    torsoGood: '178° neutral',
    hipLabelWarn: 'Elbow 72°',
    hipLabelGood: 'Elbow 45°',
    warnTitle: 'Keep Hips Level',
    warnIssue:
      'Lower back is sagging toward the floor and elbows are flaring wide past 65°.',
    goodTitle: 'Rigid Plank Line',
    goodSummary:
      'Glutes squeezed, core locked, and elbows tracking cleanly at 45° from your torso.',
    steps: [
      'Tuck your elbows slightly inward to a 45° arrow angle.',
      'Squeeze glutes and quads to hold a straight shoulder-to-ankle line.',
      'Lower chest within 2 inches of the floor before pressing up.',
    ],
  },
  deadlift: {
    label: 'Deadlift',
    targetTempo: '1-1-2 s',
    kneeWarn: '124°',
    kneeGood: '132°',
    torsoWarn: '31° rounded',
    torsoGood: '46° braced',
    hipLabelWarn: 'Hip 116°',
    hipLabelGood: 'Hip 98°',
    warnTitle: 'Brace Lumbar Spine',
    warnIssue:
      'Upper back is rounding off the floor and the bar is drifting slightly forward of mid-foot.',
    goodTitle: 'Neutral Hinge',
    goodSummary:
      'Lats packed tight, bar path locked vertically over mid-foot, and crisp hip drive.',
    steps: [
      'Pull the slack out of the bar and engage your lats before lifting.',
      'Keep shins close and drag the bar along your legs.',
      'Drive hips forward to lockout without hyperextending your lower back.',
    ],
  },
};

export function AITrainerPage() {
  const [exercise, setExercise] = useState<ExerciseFormId>('squat');
  const [formState, setFormState] = useState<'error' | 'good'>('error');
  const [voiceOn, setVoiceOn] = useState(true);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStatus, setCameraStatus] = useState('Camera AI Ready');
  const [reps, setReps] = useState<boolean[]>([true, true, true, true, true, true, false]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const config = EXERCISE_CONFIGS[exercise];
  const isGood = formState === 'good';
  const cleanCount = reps.filter(Boolean).length;
  const repDisplayCount = Math.min(10, reps.length);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  function speakCue(text: string) {
    if (!voiceOn || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.05;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore synthesis errors in restricted environments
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
      setCameraStatus('Camera AI Ready');
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus('Demo Mode Active');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
      setCameraStatus('Live Pose Tracking');
      speakCue(`Live camera active for ${config.label}`);
    } catch {
      setCameraStatus('Demo Mode Active');
    }
  }

  function handleSetForm(next: 'error' | 'good') {
    setFormState(next);
    setReps((prev) => {
      const updated = [...prev];
      updated[updated.length - 1] = next === 'good';
      return updated;
    });
    if (next === 'good') {
      speakCue(config.goodTitle);
    } else {
      speakCue(config.warnTitle);
    }
  }

  function handleSelectExercise(next: ExerciseFormId) {
    setExercise(next);
    setFormState('error');
    setReps([true, true, true, true, true, true, false]);
  }

  function handleLogRep() {
    setReps((prev) => {
      if (prev.length >= 10) return [isGood];
      return [...prev, isGood];
    });
    if (isGood) {
      speakCue(`Clean rep ${Math.min(10, reps.length + 1)}`);
    }
  }

  const accentColor = isGood ? '#B9F36A' : '#B26A00';

  return (
    <div className="max-w-7xl w-full mx-auto px-4 md:px-6 py-6 md:py-8 flex flex-col gap-6 md:gap-8">
      {/* Page Header & Exercise Selector */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-headline text-2xl md:text-4xl font-bold text-light-on-surface">
              AI Form Coach
            </h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy-brand text-lime-brand font-label text-xs font-semibold whitespace-nowrap">
              {cameraStatus}
            </span>
          </div>
          <p className="font-body text-sm text-light-on-surface-variant">
            Real-time pose tracking observes your form through your camera and coaches instant
            posture corrections.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['squat', 'pushup', 'deadlift'] as ExerciseFormId[]).map((id) => {
            const active = exercise === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectExercise(id)}
                className={`px-4 py-2 rounded-full font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-navy-brand text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                {EXERCISE_CONFIGS[id].label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => void handleToggleCamera()}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-lime-brand text-on-lime-brand font-label text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
          >
            {cameraActive ? (
              <VideoOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Video className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{cameraActive ? 'Stop Camera' : 'Start Live Camera'}</span>
          </button>
        </div>
      </section>

      {/* Main AI Trainer Workspace */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Camera & Pose Estimation Feed */}
        <div className="lg:col-span-8 bg-navy-brand text-light-on-primary rounded-lg overflow-hidden border border-dark-outline-variant flex flex-col justify-between">
          <div className="relative w-full aspect-[16/9] min-h-[280px] bg-dark-surface-container-lowest overflow-hidden">
            {!cameraActive && (
              <ImageWithFallback
                src={ASSETS.aiTrainerSquat}
                alt={`Athlete performing ${config.label} under AI pose tracking`}
                fallbackLabel="AI Camera Feed"
                className="w-full h-full object-cover opacity-95"
              />
            )}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
            />

            {/* Pose Estimation Skeletal SVG Overlay aligned to athlete side-profile */}
            <svg
              viewBox="0 0 800 450"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {/* Torso / Spine */}
              <line
                x1="400"
                y1="142"
                x2="480"
                y2="260"
                stroke={accentColor}
                strokeWidth="5"
                strokeLinecap="round"
              />
              {/* Thigh */}
              <line
                x1="480"
                y1="260"
                x2="362"
                y2="238"
                stroke="#B9F36A"
                strokeWidth="5"
                strokeLinecap="round"
              />
              {/* Shin */}
              <line
                x1="362"
                y1="238"
                x2="408"
                y2="376"
                stroke="#B9F36A"
                strokeWidth="5"
                strokeLinecap="round"
              />
              {/* Arm */}
              <line
                x1="400"
                y1="142"
                x2="448"
                y2="186"
                stroke="#B9F36A"
                strokeWidth="4"
                strokeLinecap="round"
              />

              {/* Joint Keypoints */}
              <circle cx="400" cy="142" r="8" fill="#FFFFFF" stroke="#101C2D" strokeWidth="3" />
              <circle cx="480" cy="260" r="9" fill={accentColor} stroke="#FFFFFF" strokeWidth="3" />
              <circle cx="362" cy="238" r="8" fill="#B9F36A" stroke="#101C2D" strokeWidth="3" />
              <circle cx="408" cy="376" r="7" fill="#B9F36A" stroke="#101C2D" strokeWidth="3" />

              {/* Angle Callout */}
              <rect
                x="505"
                y="245"
                width="98"
                height="30"
                rx="15"
                fill="#101C2D"
                fillOpacity="0.9"
                stroke={accentColor}
                strokeWidth="2"
              />
              <text
                x="554"
                y="265"
                textAnchor="middle"
                fill="#FFFFFF"
                fontFamily="Red Hat Mono, monospace"
                fontSize="13"
                fontWeight="700"
              >
                {isGood ? config.hipLabelGood : config.hipLabelWarn}
              </text>
            </svg>

            {/* Top Overlay Metrics */}
            <div className="absolute top-3 left-3 right-3 md:top-4 md:left-4 md:right-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-3.5 py-1 rounded-full bg-lime-brand text-on-lime-brand font-label text-xs font-semibold tabular-nums">
                  Rep {repDisplayCount} / 10
                </span>
                <span className="px-3.5 py-1 rounded-full bg-navy-brand/90 text-light-on-primary border border-dark-outline-variant font-mono text-xs tabular-nums">
                  Set 2 of 4
                </span>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full font-label text-xs font-semibold ${
                  isGood ? 'bg-success text-on-success' : 'bg-warning text-on-warning'
                }`}
              >
                {isGood ? (
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>
                  {isGood ? 'Form Optimal: Aligned' : `Correction Needed: ${config.warnTitle}`}
                </span>
              </span>
            </div>
          </div>

          {/* Bottom Telemetry Bar */}
          <div className="p-4 md:p-5 bg-navy-brand border-t border-dark-outline-variant grid grid-cols-2 sm:grid-cols-4 gap-4 items-center">
            <div>
              <span className="font-label text-xs text-light-on-primary-container block">
                Knee Angle
              </span>
              <span className="font-mono text-lg font-bold text-lime-brand tabular-nums">
                {isGood ? config.kneeGood : config.kneeWarn}
              </span>
            </div>
            <div>
              <span className="font-label text-xs text-light-on-primary-container block">
                Torso Lean
              </span>
              <span className="font-mono text-base md:text-lg font-bold text-light-on-primary tabular-nums">
                {isGood ? config.torsoGood : config.torsoWarn}
              </span>
            </div>
            <div>
              <span className="font-label text-xs text-light-on-primary-container block">
                Tempo
              </span>
              <span className="font-mono text-lg font-bold text-light-on-primary tabular-nums">
                {config.targetTempo}
              </span>
            </div>
            <div className="flex sm:justify-end">
              <button
                type="button"
                onClick={() => setVoiceOn((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-dark-surface-container text-light-on-primary border border-dark-outline-variant font-label text-xs font-semibold hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
              >
                {voiceOn ? (
                  <Volume2 className="w-4 h-4 text-lime-brand" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4 text-light-on-primary-container" aria-hidden="true" />
                )}
                <span>{voiceOn ? 'Voice Coach: On' : 'Voice Coach: Muted'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Form Guidance & Correction Panel */}
        <aside className="lg:col-span-4 flex flex-col gap-6">
          <article className="bg-light-surface-container-lowest rounded-lg p-6 border border-light-outline-variant flex flex-col gap-5 flex-1">
            <header className="flex items-start justify-between gap-3">
              <div>
                <span className="font-label text-xs font-semibold text-light-on-surface-variant block">
                  AI Form Analysis
                </span>
                <h2 className="font-headline text-2xl font-bold text-light-on-surface mt-0.5">
                  {isGood ? config.goodTitle : config.warnTitle}
                </h2>
              </div>
              <span
                className={`px-3 py-1 rounded-full font-mono text-xs font-bold tabular-nums whitespace-nowrap ${
                  isGood ? 'bg-success text-on-success' : 'bg-warning text-on-warning'
                }`}
              >
                {isGood ? '96% Form' : '74% Form'}
              </span>
            </header>

            <div
              className={`p-4 rounded-md flex items-start gap-2.5 font-body text-sm leading-relaxed ${
                isGood
                  ? 'bg-lime-brand text-on-lime-brand'
                  : 'bg-light-error-container text-light-on-error-container'
              }`}
            >
              {isGood ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <p>{isGood ? config.goodSummary : config.warnIssue}</p>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="font-label text-sm font-semibold text-light-on-surface">
                How to correct it now:
              </span>
              <ol className="flex flex-col gap-2.5 font-body text-sm text-light-on-surface-variant">
                {config.steps.map((step, idx) => (
                  <li key={step} className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-navy-brand text-light-on-primary font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-auto pt-4 border-t border-light-outline-variant flex flex-col gap-2.5">
              <span className="font-label text-xs font-semibold text-light-on-surface-variant">
                Preview AI detection state:
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSetForm('error')}
                  className={`py-2 px-3 rounded-full font-label text-xs font-semibold border transition-colors cursor-pointer ${
                    !isGood
                      ? 'bg-warning text-on-warning border-warning'
                      : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant'
                  }`}
                >
                  Form Warning
                </button>
                <button
                  type="button"
                  onClick={() => handleSetForm('good')}
                  className={`py-2 px-3 rounded-full font-label text-xs font-semibold transition-opacity cursor-pointer ${
                    isGood
                      ? 'bg-lime-brand text-on-lime-brand'
                      : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant'
                  }`}
                >
                  Form Corrected
                </button>
              </div>
              <button
                type="button"
                onClick={handleLogRep}
                className="w-full py-2 rounded-full bg-navy-brand text-lime-brand font-label text-xs font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                + Record Next Rep
              </button>
            </div>
          </article>

          {/* Session Rep Quality */}
          <article className="bg-light-surface-container-lowest rounded-lg p-5 border border-light-outline-variant flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-sm font-semibold text-light-on-surface">
                Session Rep Quality
              </span>
              <span className="font-mono text-xs text-light-secondary tabular-nums">
                {cleanCount} / {reps.length} clean reps
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {reps.map((clean, idx) => (
                <span
                  key={`rep-${idx}`}
                  className={`px-2.5 py-1 rounded-full font-mono text-xs font-semibold tabular-nums ${
                    clean ? 'bg-success text-on-success' : 'bg-warning text-on-warning'
                  }`}
                >
                  R{idx + 1} {clean ? '✓' : '⚠'}
                </span>
              ))}
            </div>
          </article>
        </aside>
      </section>
    </div>
  );
}
