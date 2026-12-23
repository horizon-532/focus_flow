import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Maximize2, Minimize2, Pause, Play, RotateCcw } from 'lucide-react';
import type { TimerMode } from '../types/focusflow';
import { playCompletionChime } from '../utils/audio';

interface PomodoroTimerCardProps {
  focusMinutes?: number;
  shortBreakMinutes?: number;
  longBreakMinutes?: number;
  soundEnabled?: boolean;
  compact?: boolean;
  fullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onCompleteSession?: (mode: TimerMode, minutes: number) => void;
  activeLabel?: string;
  externalLaunch?: {
    mode: TimerMode;
    durationMinutes: number;
    autoStart: boolean;
    token: number;
  } | null;
  onExternalLaunchHandled?: () => void;
}

const MODE_META: Record<TimerMode, { label: string; accent: string; track: string }> = {
  focus: { label: 'Focus', accent: '#456BFF', track: '#DBEAFE' },
  shortBreak: { label: 'Short Break', accent: '#38BDF8', track: '#E0F2FE' },
  longBreak: { label: 'Long Break', accent: '#A78BFA', track: '#EDE9FE' },
};

export function PomodoroTimerCard({
  focusMinutes = 25,
  shortBreakMinutes = 5,
  longBreakMinutes = 15,
  soundEnabled = true,
  compact = false,
  fullscreen = false,
  onToggleFullscreen,
  onCompleteSession,
  activeLabel,
  externalLaunch,
  onExternalLaunchHandled,
}: PomodoroTimerCardProps) {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [isRunning, setIsRunning] = useState(false);

  const durations = useMemo<Record<TimerMode, number>>(
    () => ({
      focus: Math.max(1, focusMinutes) * 60,
      shortBreak: Math.max(1, shortBreakMinutes) * 60,
      longBreak: Math.max(1, longBreakMinutes) * 60,
    }),
    [focusMinutes, shortBreakMinutes, longBreakMinutes]
  );

  const [secondsLeft, setSecondsLeft] = useState(durations.focus);
  const completedRef = useRef(false);
  const lastLaunchTokenRef = useRef<number | null>(null);

  // Sync remaining time when durations change while timer is idle
  useEffect(() => {
    if (!isRunning && lastLaunchTokenRef.current === null) {
      setSecondsLeft(durations[mode]);
    }
  }, [durations, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle voice-triggered session launch
  useEffect(() => {
    if (!externalLaunch || externalLaunch.token === lastLaunchTokenRef.current) return;
    lastLaunchTokenRef.current = externalLaunch.token;
    completedRef.current = false;
    setMode(externalLaunch.mode);
    setSecondsLeft(Math.max(1, externalLaunch.durationMinutes) * 60);
    setIsRunning(externalLaunch.autoStart);
    onExternalLaunchHandled?.();
  }, [externalLaunch, onExternalLaunchHandled]);

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setIsRunning(false);
          if (!completedRef.current) {
            completedRef.current = true;
            if (soundEnabled) playCompletionChime();
            onCompleteSession?.(mode, Math.round(durations[mode] / 60));
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, mode, durations, soundEnabled, onCompleteSession]);

  const handleModeChange = (nextMode: TimerMode) => {
    setIsRunning(false);
    completedRef.current = false;
    lastLaunchTokenRef.current = null;
    setMode(nextMode);
    setSecondsLeft(durations[nextMode]);
  };

  const handleStartPause = () => {
    if (secondsLeft === 0) {
      completedRef.current = false;
      setSecondsLeft(durations[mode]);
    }
    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    setIsRunning(false);
    completedRef.current = false;
    lastLaunchTokenRef.current = null;
    setSecondsLeft(durations[mode]);
  };

  const total = durations[mode];
  const progress = total > 0 ? (total - secondsLeft) / total : 0;
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const size = compact ? 220 : fullscreen ? 340 : 280;
  const strokeWidth = compact ? 10 : 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);
  const meta = MODE_META[mode];

  return (
    <div
      className={`flex flex-col items-center ${
        compact ? 'gap-5' : fullscreen ? 'gap-8' : 'gap-6'
      }`}
    >
      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Timer mode"
        className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60"
      >
        {(['focus', 'shortBreak', 'longBreak'] as TimerMode[]).map((item) => {
          const active = mode === item;
          return (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleModeChange(item)}
              className={`relative px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {active && (
                <motion.span
                  layoutId={compact ? 'demo-timer-tab' : fullscreen ? 'fs-timer-tab' : 'room-timer-tab'}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 rounded-lg bg-white dark:bg-[#1A2444] shadow-sm"
                />
              )}
              <span className="relative z-10">{MODE_META[item].label}</span>
            </button>
          );
        })}
      </div>

      {/* Circular SVG Progress Ring */}
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className="-rotate-90"
          role="img"
          aria-label={`${meta.label} timer ${mins}:${secs}`}
        >
          <defs>
            <linearGradient id={`timer-grad-${compact ? 'c' : fullscreen ? 'f' : 'r'}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={meta.accent} />
              <stop offset="100%" stopColor={mode === 'focus' ? '#A78BFA' : '#456BFF'} />
            </linearGradient>
          </defs>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-200/80 dark:text-slate-800"
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={`url(#timer-grad-${compact ? 'c' : fullscreen ? 'f' : 'r'})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <span className="text-xs font-medium tracking-wide text-slate-500 dark:text-slate-400">
            {secondsLeft === 0 ? 'Session complete' : isRunning ? `${meta.label} in progress` : meta.label}
          </span>
          <span
            className={`mt-1.5 font-mono font-semibold tracking-tight tabular-nums text-slate-900 dark:text-white ${
              compact ? 'text-4xl' : fullscreen ? 'text-7xl' : 'text-5xl'
            }`}
          >
            {mins}:{secs}
          </span>
          {activeLabel && (
            <span className="mt-2 text-xs text-slate-500 dark:text-slate-400 truncate max-w-[180px]">
              {activeLabel}
            </span>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={handleStartPause}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#456BFF] hover:bg-[#3558EE] text-white font-medium text-sm shadow-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#456BFF]"
        >
          {isRunning ? (
            <>
              <Pause className="w-4 h-4" />
              Pause
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              {secondsLeft === total ? 'Start' : secondsLeft === 0 ? 'Restart' : 'Resume'}
            </>
          )}
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={handleReset}
          aria-label="Reset timer"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#161F3B] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </motion.button>

        {onToggleFullscreen && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={onToggleFullscreen}
            aria-label={fullscreen ? 'Exit fullscreen mode' : 'Enter fullscreen mode'}
            className="inline-flex items-center justify-center p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#161F3B] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </motion.button>
        )}
      </div>
    </div>
  );
}
