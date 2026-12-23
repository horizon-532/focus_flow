import { FormEvent, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Plus, Trash2, X } from 'lucide-react';
import { useFocusFlow } from '../context/FocusFlowContext';
import { formatDateKey, getRelativeDateKey } from '../data/seedData';
import { SUBJECTS, SUBJECT_COLORS, type Subject } from '../types/focusflow';
import { formatMinutesAsHours } from '../utils/metrics';

type ViewMode = 'daily' | 'weekly';

export function PlannerPage() {
  const { state, addStudySession, updateStudySession, deleteStudySession, toggleStudySessionComplete } =
    useFocusFlow();

  const [viewMode, setViewMode] = useState<ViewMode>('weekly');
  const [selectedDate, setSelectedDate] = useState(getRelativeDateKey(0));
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<Subject>('Mathematics');
  const [date, setDate] = useState(getRelativeDateKey(0));
  const [startTime, setStartTime] = useState('16:00');
  const [endTime, setEndTime] = useState('17:30');
  const [actualMinutes, setActualMinutes] = useState(0);

  const weekDays = useMemo(() => {
    return [-1, 0, 1, 2, 3, 4, 5].map((offset) => {
      const d = new Date();
      d.setDate(d.getDate() + offset);
      return {
        key: formatDateKey(d),
        shortDay: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNum: d.getDate(),
        month: d.toLocaleDateString('en-US', { month: 'short' }),
        isToday: offset === 0,
      };
    });
  }, []);

  const totalPlanned = state.studySessions.reduce((acc, s) => acc + s.plannedMinutes, 0);
  const totalActual = state.studySessions.reduce((acc, s) => acc + s.actualMinutes, 0);
  const ratioPct = totalPlanned > 0 ? Math.min(100, Math.round((totalActual / totalPlanned) * 100)) : 0;

  const dailySessions = state.studySessions.filter((s) => s.date === selectedDate);

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addStudySession({
      title: title.trim(),
      subject,
      date,
      startTime,
      endTime,
      actualMinutes: Math.max(0, actualMinutes),
    });
    setTitle('');
    setActualMinutes(0);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Study Planner
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Plan focused study blocks and compare planned versus actual minutes.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60">
            {(['daily', 'weekly'] as ViewMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                  viewMode === mode
                    ? 'bg-white dark:bg-[#1A2444] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setDate(selectedDate);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#456BFF] hover:bg-[#3558EE] text-white text-sm font-medium shadow-sm transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add Session
          </button>
        </div>
      </div>

      {/* Planned vs Actual Summary */}
      <div className="rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Planned vs. actual study time
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Across {state.studySessions.length} scheduled study blocks
            </p>
          </div>
          <div className="text-sm font-mono tabular-nums text-slate-700 dark:text-slate-200">
            <span className="font-semibold text-[#456BFF] dark:text-[#38BDF8]">{formatMinutesAsHours(totalActual)}</span>
            {' / '}
            <span>{formatMinutesAsHours(totalPlanned)} planned</span>
            <span className="text-slate-400"> · {ratioPct}%</span>
          </div>
        </div>
        <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: ratioPct / 100 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: '0% 50%' }}
            className="h-full w-full rounded-full bg-gradient-to-r from-[#456BFF] to-[#38BDF8]"
          />
        </div>
      </div>

      {viewMode === 'weekly' ? (
        /* Weekly Calendar Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
          {weekDays.map((day) => {
            const sessions = state.studySessions.filter((s) => s.date === day.key);
            return (
              <div
                key={day.key}
                className={`rounded-2xl border p-3.5 min-h-[220px] flex flex-col ${
                  day.isToday
                    ? 'bg-[#456BFF]/[0.04] dark:bg-[#456BFF]/10 border-[#456BFF]/40 dark:border-[#456BFF]/50'
                    : 'bg-white dark:bg-[#121931] border-slate-200/90 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-100 dark:border-slate-800/80">
                  <div>
                    <p className={`text-xs font-medium ${day.isToday ? 'text-[#456BFF] dark:text-[#38BDF8]' : 'text-slate-500 dark:text-slate-400'}`}>
                      {day.shortDay}
                    </p>
                    <p className="font-display text-lg font-bold tabular-nums text-slate-900 dark:text-white leading-tight">
                      {day.dayNum}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDate(day.key);
                      setSelectedDate(day.key);
                      setModalOpen(true);
                    }}
                    aria-label={`Add session on ${day.key}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#456BFF] dark:hover:text-[#38BDF8] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {sessions.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">Open day</p>
                ) : (
                  <div className="space-y-2 flex-1">
                    {sessions.map((session) => (
                      <div
                        key={session.id}
                        className="rounded-xl p-2.5 bg-slate-50 dark:bg-[#0B1020] border border-slate-200/70 dark:border-slate-800 space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {session.startTime}–{session.endTime}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleStudySessionComplete(session.id)}
                            aria-label="Toggle session complete"
                            className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition-colors ${
                              session.completed
                                ? 'bg-[#456BFF] text-white'
                                : 'border border-slate-300 dark:border-slate-600'
                            }`}
                          >
                            {session.completed && <Check className="w-2.5 h-2.5" />}
                          </button>
                        </div>
                        <p
                          className={`text-xs font-semibold leading-snug ${
                            session.completed
                              ? 'line-through text-slate-400'
                              : 'text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          {session.title}
                        </p>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="truncate">{session.subject}</span>
                          <span className="font-mono tabular-nums shrink-0">{session.actualMinutes}/{session.plannedMinutes}m</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Daily Detailed View */
        <div className="rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Schedule for {selectedDate}
            </h2>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3 py-2 text-xs font-mono text-slate-800 dark:text-slate-100"
            />
          </div>

          {dailySessions.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No study sessions planned for this date.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDate(selectedDate);
                  setModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#456BFF] dark:text-[#38BDF8] hover:underline"
              >
                <Plus className="w-3.5 h-3.5" />
                Add a study block
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {dailySessions.map((s) => (
                <div key={s.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() => toggleStudySessionComplete(s.id)}
                      aria-label="Toggle completed"
                      className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                        s.completed
                          ? 'bg-[#456BFF] text-white'
                          : 'border border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {s.completed && <Check className="w-3.5 h-3.5" />}
                    </button>
                    <div>
                      <p className={`text-sm font-semibold ${s.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                        {s.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <span style={{ color: SUBJECT_COLORS[s.subject] }} className="font-medium">
                          {s.subject}
                        </span>
                        {' · '}
                        <span className="font-mono tabular-nums">
                          {s.startTime}–{s.endTime} ({s.plannedMinutes}m planned)
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:pl-0 pl-8">
                    <label className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span>Actual:</span>
                      <input
                        type="number"
                        min={0}
                        max={480}
                        value={s.actualMinutes}
                        onChange={(e) =>
                          updateStudySession(s.id, {
                            actualMinutes: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-16 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-2 py-1 text-xs font-mono tabular-nums text-slate-900 dark:text-white"
                      />
                      <span>m</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => deleteStudySession(s.id)}
                      aria-label="Delete study session"
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add Session Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-white dark:bg-[#121931] border border-slate-200 dark:border-slate-700 p-6 shadow-xl"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Schedule Study Session
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close dialog"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label htmlFor="session-title" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Session Title
                  </label>
                  <input
                    id="session-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Organic Chemistry Review"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="session-subject" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Subject
                    </label>
                    <select
                      id="session-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value as Subject)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3 py-2.5 text-sm text-slate-900 dark:text-white"
                    >
                      {SUBJECTS.map((subj) => (
                        <option key={subj} value={subj}>
                          {subj}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="session-date" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Date
                    </label>
                    <input
                      id="session-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3 py-2.5 text-sm font-mono text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="session-start" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Start
                    </label>
                    <input
                      id="session-start"
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-2.5 py-2 text-sm font-mono text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="session-end" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      End
                    </label>
                    <input
                      id="session-end"
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-2.5 py-2 text-sm font-mono text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="session-actual" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      Actual (m)
                    </label>
                    <input
                      id="session-actual"
                      type="number"
                      min={0}
                      max={480}
                      value={actualMinutes}
                      onChange={(e) => setActualMinutes(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-2.5 py-2 text-sm font-mono tabular-nums text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#456BFF] hover:bg-[#3558EE] text-white text-sm font-medium"
                  >
                    Save Session
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
