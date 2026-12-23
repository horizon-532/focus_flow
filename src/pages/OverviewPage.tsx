import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Presentation,
  Target,
  Timer,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFocusFlow } from '../context/FocusFlowContext';
import { ACHIEVEMENTS, getRelativeDateKey } from '../data/seedData';
import {
  calculateOverallStreak,
  formatMinutesAsHours,
  getDailySeries,
  getTodayFocusMinutes,
  getWeeklyFocusMinutes,
} from '../utils/metrics';

export function OverviewPage() {
  const { state, toggleTaskComplete } = useFocusFlow();

  const todayKey = getRelativeDateKey(0);
  const todayMinutes = getTodayFocusMinutes(state);
  const weeklyMinutes = getWeeklyFocusMinutes(state);
  const dailyGoal = Math.max(15, state.settings.dailyGoalMinutes);
  const dailyPct = Math.min(100, Math.round((todayMinutes / dailyGoal) * 100));
  const streak = calculateOverallStreak(state);
  const completedTasksCount = state.tasks.filter((t) => t.completed).length;
  const totalTasksCount = state.tasks.length;
  const dailySeries = getDailySeries(state, 7);

  const upcomingSessions = state.studySessions
    .filter((s) => s.date >= todayKey)
    .slice(0, 4);

  const priorityTasks = state.tasks
    .filter((t) => !t.completed)
    .slice(0, 4);

  const unlockedSet = new Set(state.unlockedAchievements.map((u) => u.id));
  const recentAchievements = ACHIEVEMENTS.filter((a) => unlockedSet.has(a.id)).slice(0, 3);

  const firstName = state.settings.studentName.trim().split(' ')[0] || 'Student';
  const hour = new Date().getHours();
  const timeGreeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';

  const isDark = state.settings.theme === 'dark';

  return (
    <div className="space-y-7">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {timeGreeting}, {firstName}!
          </h1>
          <p className="mt-1 text-sm sm:text-base text-slate-500 dark:text-slate-400">
            Ready to make today count? · {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/app/focus"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#456BFF] hover:bg-[#3558EE] text-white text-sm font-medium shadow-sm transition-colors whitespace-nowrap"
          >
            <Timer className="w-4 h-4" />
            Start Focus Session
          </Link>
          <Link
            to="/present"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#121931] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-medium transition-colors whitespace-nowrap"
          >
            <Presentation className="w-4 h-4 text-[#456BFF] dark:text-[#38BDF8]" />
            Presentation Mode
          </Link>
        </div>
      </div>

      {/* 4 KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: "Today's study time",
            value: formatMinutesAsHours(todayMinutes),
            sub: `${formatMinutesAsHours(weeklyMinutes)} in the last 7 days`,
            icon: Clock,
            color: 'text-[#456BFF] dark:text-[#38BDF8]',
          },
          {
            label: 'Daily goal progress',
            value: `${dailyPct}%`,
            sub: `${todayMinutes} of ${dailyGoal} target minutes`,
            icon: Target,
            color: 'text-[#7C3AED] dark:text-[#A78BFA]',
          },
          {
            label: 'Completed tasks',
            value: `${completedTasksCount} / ${totalTasksCount}`,
            sub: `${totalTasksCount - completedTasksCount} remaining in backlog`,
            icon: CheckCircle2,
            color: 'text-emerald-600 dark:text-emerald-400',
          },
          {
            label: 'Current study streak',
            value: `${streak} day${streak === 1 ? '' : 's'}`,
            sub: streak >= 5 ? 'Strong consistency kept up' : 'Study daily to extend streak',
            icon: Flame,
            color: 'text-amber-500',
          },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </span>
                <Icon className={`w-4 h-4 ${card.color}`} />
              </div>
              <div className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
                {card.value}
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.sub}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Main Chart + Daily Goal Ring */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Focus time trend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Daily minutes logged over the last 7 days
              </p>
            </div>
            <Link
              to="/app/analytics"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#456BFF] dark:text-[#38BDF8] hover:underline whitespace-nowrap"
            >
              Full Analytics
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailySeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="overviewArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#456BFF" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#456BFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={isDark ? '#1E2947' : '#E2E8F0'}
                  vertical={false}
                />
                <XAxis
                  dataKey="shortDay"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }}
                  unit="m"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0B1020' : '#0F172A',
                    border: '1px solid #334155',
                    borderRadius: '10px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                  formatter={(v) => [`${v ?? 0} minutes`, 'Focused']}
                />
                <Area
                  type="monotone"
                  dataKey="minutes"
                  stroke="#456BFF"
                  strokeWidth={2.5}
                  fill="url(#overviewArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Daily Goal Ring Card */}
        <section className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-6 flex flex-col items-center justify-between">
          <div className="w-full text-left">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Daily goal
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {Math.max(0, dailyGoal - todayMinutes)} minutes left to hit today&apos;s target
            </p>
          </div>

          <div className="relative w-44 h-44 my-4">
            <svg viewBox="0 0 120 120" className="-rotate-90 w-full h-full">
              <defs>
                <linearGradient id="dailyGoalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#456BFF" />
                  <stop offset="100%" stopColor="#38BDF8" />
                </linearGradient>
              </defs>
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="currentColor"
                strokeWidth="10"
                className="text-slate-200/80 dark:text-slate-800"
              />
              <motion.circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="url(#dailyGoalGrad)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={314.16}
                initial={{ strokeDashoffset: 314.16 }}
                animate={{ strokeDashoffset: 314.16 * (1 - dailyPct / 100) }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-white">
                {dailyPct}%
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {todayMinutes} / {dailyGoal}m
              </span>
            </div>
          </div>

          <Link
            to="/app/settings"
            className="w-full py-2 px-4 rounded-xl text-center text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Adjust Daily Target
          </Link>
        </section>
      </div>

      {/* Upcoming Sessions, Open Tasks, Recent Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Upcoming Study Sessions */}
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Upcoming activities
            </h2>
            <Link
              to="/app/planner"
              className="text-xs font-medium text-[#456BFF] dark:text-[#38BDF8] hover:underline"
            >
              Open Planner
            </Link>
          </div>

          {upcomingSessions.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <CalendarDays className="w-7 h-7 mx-auto text-slate-300 dark:text-slate-600" />
              <p className="text-sm text-slate-500 dark:text-slate-400">No upcoming study blocks scheduled.</p>
              <Link
                to="/app/planner"
                className="inline-block text-xs font-medium text-[#456BFF] dark:text-[#38BDF8] hover:underline"
              >
                Schedule your first block
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {upcomingSessions.map((session) => (
                <div key={session.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {session.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {session.subject} · {session.date === todayKey ? 'Today' : session.date} · {session.startTime}–{session.endTime}
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                    {session.plannedMinutes}m
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Priority Tasks */}
        <section className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Up next
            </h2>
            <Link
              to="/app/tasks"
              className="text-xs font-medium text-[#456BFF] dark:text-[#38BDF8] hover:underline"
            >
              Manage Tasks
            </Link>
          </div>

          {priorityTasks.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <CheckCircle2 className="w-7 h-7 mx-auto text-emerald-500" />
              <p className="text-sm text-slate-500 dark:text-slate-400">All tasks are complete!</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {priorityTasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => toggleTaskComplete(task.id)}
                  className="w-full text-left flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors border border-transparent hover:border-slate-200/70 dark:hover:border-slate-700/60"
                >
                  <span className="mt-0.5 w-4.5 h-4.5 rounded-md border border-slate-300 dark:border-slate-600 flex items-center justify-center shrink-0">
                    {task.completed && <Check className="w-3 h-3" />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100 leading-snug">
                      {task.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {task.subject} · {task.priority} priority
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Recent Achievements */}
        <section className="lg:col-span-3 rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Milestones
            </h2>
            <Link
              to="/app/achievements"
              className="text-xs font-medium text-[#456BFF] dark:text-[#38BDF8] hover:underline"
            >
              View All
            </Link>
          </div>

          {recentAchievements.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Complete a focus session to unlock your first achievement.
            </p>
          ) : (
            <div className="space-y-3">
              {recentAchievements.map((ach) => (
                <div
                  key={ach.id}
                  className="flex items-start gap-3 py-2 border-b last:border-b-0 border-slate-100 dark:border-slate-800"
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white"
                    style={{ backgroundColor: ach.accentColor }}
                  >
                    <Award className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-tight">
                      {ach.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {ach.requirementLabel}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
