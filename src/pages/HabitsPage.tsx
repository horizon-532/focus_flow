import { FormEvent, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Flame, Plus, Trash2 } from 'lucide-react';
import { useFocusFlow } from '../context/FocusFlowContext';
import { formatDateKey, getRelativeDateKey } from '../data/seedData';
import { SUBJECTS, type Subject } from '../types/focusflow';
import { calculateHabitStreak } from '../utils/metrics';

export function HabitsPage() {
  const { state, addHabit, deleteHabit, toggleHabitDate } = useFocusFlow();
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<Subject>('Mathematics');
  const [targetMinutes, setTargetMinutes] = useState(30);

  const last7Days = useMemo(() => {
    return [-6, -5, -4, -3, -2, -1, 0].map((offset) => {
      const d = new Date();
      d.setDate(d.getDate() + offset);
      return {
        key: formatDateKey(d),
        shortDay: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNum: d.getDate(),
        isToday: offset === 0,
      };
    });
  }, []);

  const todayKey = getRelativeDateKey(0);
  const completedToday = state.habits.filter((h) => h.completedDates.includes(todayKey)).length;
  const totalSlots = state.habits.length * 7;
  const completedSlots = state.habits.reduce(
    (sum, h) => sum + last7Days.filter((d) => h.completedDates.includes(d.key)).length,
    0
  );
  const weeklyPct = totalSlots > 0 ? Math.round((completedSlots / totalSlots) * 100) : 0;

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addHabit({
      title: title.trim(),
      subject,
      targetMinutes: Math.max(5, targetMinutes),
    });
    setTitle('');
    setTargetMinutes(30);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Habit Tracker
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Build daily study consistency across reading, practice, and active recall.
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Completed today</p>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {completedToday} / {state.habits.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Weekly consistency</p>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[#456BFF] dark:text-[#38BDF8]">
            {weeklyPct}%
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Best active streak</p>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-amber-500">
            {state.habits.reduce((best, h) => Math.max(best, calculateHabitStreak(h)), 0)} days
          </p>
        </div>
      </div>

      {/* Add Habit Bar */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center gap-3"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a daily habit (e.g. Daily Reading, Revision)..."
          className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#456BFF]/40"
        />
        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value as Subject)}
          aria-label="Habit subject"
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3 py-2.5 text-sm text-slate-900 dark:text-white"
        >
          {SUBJECTS.map((subj) => (
            <option key={subj} value={subj}>
              {subj}
            </option>
          ))}
        </select>
        <input
          type="number"
          min={5}
          max={240}
          value={targetMinutes}
          onChange={(e) => setTargetMinutes(Number(e.target.value))}
          aria-label="Target minutes"
          className="w-full md:w-24 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:text-white"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#456BFF] hover:bg-[#3558EE] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Habit
        </button>
      </form>

      {/* Weekly Matrix */}
      <div className="rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 overflow-x-auto">
        {state.habits.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            Create your first daily study habit above to start tracking streaks.
          </p>
        ) : (
          <table className="w-full min-w-[680px] text-left">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-5">Habit</th>
                {last7Days.map((d) => (
                  <th
                    key={d.key}
                    className={`py-3.5 px-2 text-center font-mono ${
                      d.isToday ? 'text-[#456BFF] dark:text-[#38BDF8]' : ''
                    }`}
                  >
                    <div>{d.shortDay}</div>
                    <div className="text-[11px] opacity-80">{d.dayNum}</div>
                  </th>
                ))}
                <th className="py-3.5 px-4 text-right">Streak</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {state.habits.map((habit) => {
                const streak = calculateHabitStreak(habit);
                return (
                  <tr key={habit.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="py-4 px-5">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{habit.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {habit.subject} · {habit.targetMinutes}m daily
                      </p>
                    </td>

                    {last7Days.map((d) => {
                      const done = habit.completedDates.includes(d.key);
                      return (
                        <td key={d.key} className="py-4 px-2 text-center">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.85 }}
                            onClick={() => toggleHabitDate(habit.id, d.key)}
                            aria-label={`Mark ${habit.title} ${done ? 'incomplete' : 'complete'} on ${d.key}`}
                            className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors ${
                              done
                                ? 'bg-gradient-to-br from-[#456BFF] to-[#7C8BFF] text-white shadow-sm'
                                : 'bg-slate-100 dark:bg-slate-800 text-transparent hover:border-[#456BFF] border border-transparent'
                            }`}
                          >
                            <Check className="w-4 h-4" />
                          </motion.button>
                        </td>
                      );
                    })}

                    <td className="py-4 px-4 text-right">
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                        <Flame className={`w-3.5 h-3.5 ${streak > 0 ? 'text-amber-500' : 'text-slate-300 dark:text-slate-600'}`} />
                        {streak}d
                      </span>
                    </td>

                    <td className="py-4 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => deleteHabit(habit.id)}
                        aria-label={`Delete habit ${habit.title}`}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
