import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SlidersHorizontal, Trash2, Volume2, VolumeX, X } from 'lucide-react';
import { PomodoroTimerCard } from '../components/PomodoroTimerCard';
import { useFocusFlow } from '../context/FocusFlowContext';
import { SUBJECTS, type Subject, type TimerMode } from '../types/focusflow';
import { formatMinutesAsHours, getTodayFocusMinutes } from '../utils/metrics';

export function FocusRoomPage() {
  const {
    state,
    logFocusSession,
    deleteFocusRecord,
    updateTimerSettings,
    pendingFocusLaunch,
    clearPendingFocusLaunch,
  } = useFocusFlow();
  const [selectedSubject, setSelectedSubject] = useState<Subject>('Mathematics');
  const [taskNote, setTaskNote] = useState('');
  const [fullscreen, setFullscreen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeLaunch, setActiveLaunch] = useState(pendingFocusLaunch);

  useEffect(() => {
    if (!pendingFocusLaunch) return;
    setSelectedSubject(pendingFocusLaunch.subject);
    if (pendingFocusLaunch.taskTitle) setTaskNote(pendingFocusLaunch.taskTitle);
    setActiveLaunch(pendingFocusLaunch);
    clearPendingFocusLaunch();
  }, [pendingFocusLaunch, clearPendingFocusLaunch]);

  const todayMinutes = getTodayFocusMinutes(state);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen]);

  const handleComplete = (mode: TimerMode, minutes: number) => {
    logFocusSession({
      mode,
      subject: selectedSubject,
      durationMinutes: minutes,
      taskTitle: taskNote.trim() || undefined,
    });
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Focus Room
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Distraction-free Pomodoro intervals · {formatMinutesAsHours(todayMinutes)} focused today
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => updateTimerSettings({ soundEnabled: !state.settings.timer.soundEnabled })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#121931] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            {state.settings.timer.soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-[#456BFF] dark:text-[#38BDF8]" />
                Chime On
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-slate-400" />
                Muted
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#121931] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Timer Settings
          </button>
        </div>
      </div>

      {/* Collapsible Custom Timer Settings */}
      <AnimatePresence>
        {settingsOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl bg-white dark:bg-[#121931] border border-slate-200 dark:border-slate-800 p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Custom Interval Durations (minutes)
              </h2>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label="Close timer settings"
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: 'Focus session', key: 'focusMinutes' as const, min: 1, max: 120 },
                { label: 'Short break', key: 'shortBreakMinutes' as const, min: 1, max: 30 },
                { label: 'Long break', key: 'longBreakMinutes' as const, min: 5, max: 60 },
              ].map((field) => (
                <label key={field.key} className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {field.label}
                  </span>
                  <input
                    type="number"
                    min={field.min}
                    max={field.max}
                    value={state.settings.timer[field.key]}
                    onChange={(e) => {
                      const val = Math.max(field.min, Math.min(field.max, Number(e.target.value) || field.min));
                      updateTimerSettings({ [field.key]: val });
                    }}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#456BFF]/40"
                  />
                </label>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Timer Card */}
        <section className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-7 sm:p-10 flex flex-col items-center">
          <div className="w-full max-w-md mb-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="sr-only">Study subject</span>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value as Subject)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#456BFF]/40"
              >
                {SUBJECTS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </label>
            <input
              type="text"
              value={taskNote}
              onChange={(e) => setTaskNote(e.target.value)}
              placeholder="Current focus topic..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3 py-2 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#456BFF]/40"
            />
          </div>

          <PomodoroTimerCard
            focusMinutes={state.settings.timer.focusMinutes}
            shortBreakMinutes={state.settings.timer.shortBreakMinutes}
            longBreakMinutes={state.settings.timer.longBreakMinutes}
            soundEnabled={state.settings.timer.soundEnabled}
            onToggleFullscreen={() => setFullscreen(true)}
            onCompleteSession={handleComplete}
            activeLabel={taskNote.trim() || selectedSubject}
            externalLaunch={activeLaunch}
            onExternalLaunchHandled={() => setActiveLaunch(null)}
          />

          <button
            type="button"
            onClick={() => handleComplete('focus', state.settings.timer.focusMinutes)}
            className="mt-6 text-xs font-medium text-slate-500 hover:text-[#456BFF] dark:text-slate-400 dark:hover:text-[#38BDF8] transition-colors"
          >
            Log completed {state.settings.timer.focusMinutes}m session manually
          </button>
        </section>

        {/* Session History */}
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Session history
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {state.focusHistory.length} recorded sessions
              </p>
            </div>
          </div>

          {state.focusHistory.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No sessions recorded yet. Complete your first Pomodoro to build your log.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[430px] overflow-y-auto pr-1">
              {state.focusHistory.slice(0, 20).map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3 group">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                      {item.taskTitle || `${item.subject} ${item.mode === 'focus' ? 'focus' : 'break'}`}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.subject} · {item.date} · {item.mode === 'focus' ? 'Focus' : 'Break'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                      {item.durationMinutes}m
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteFocusRecord(item.id)}
                      aria-label="Delete session record"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 opacity-70 hover:opacity-100 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Distraction-Free Fullscreen Overlay */}
      <AnimatePresence>
        {fullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-[#0B1020] text-white flex flex-col items-center justify-center p-6"
          >
            <div className="absolute top-6 right-6 flex items-center gap-3">
              <span className="text-xs text-slate-400 hidden sm:inline">Press Esc to exit</span>
              <button
                type="button"
                onClick={() => setFullscreen(false)}
                aria-label="Exit fullscreen focus room"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
                Exit Fullscreen
              </button>
            </div>

            <div className="text-center mb-8">
              <p className="text-sm font-medium text-[#38BDF8]">{selectedSubject}</p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
                {taskNote.trim() || 'Deep Focus Session'}
              </h2>
            </div>

            <PomodoroTimerCard
              fullscreen
              focusMinutes={state.settings.timer.focusMinutes}
              shortBreakMinutes={state.settings.timer.shortBreakMinutes}
              longBreakMinutes={state.settings.timer.longBreakMinutes}
              soundEnabled={state.settings.timer.soundEnabled}
              onToggleFullscreen={() => setFullscreen(false)}
              onCompleteSession={handleComplete}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
