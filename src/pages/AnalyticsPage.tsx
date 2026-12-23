import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFocusFlow } from '../context/FocusFlowContext';
import { SUBJECT_COLORS } from '../types/focusflow';
import {
  calculateOverallStreak,
  formatMinutesAsHours,
  getDailySeries,
  getSubjectDistribution,
  getTotalFocusMinutes,
  getWeeklyFocusMinutes,
} from '../utils/metrics';

export function AnalyticsPage() {
  const { state } = useFocusFlow();
  const isDark = state.settings.theme === 'dark';

  const weeklySeries = getDailySeries(state, 7);
  const biWeeklySeries = getDailySeries(state, 14);
  const subjectData = getSubjectDistribution(state);

  const weeklyMinutes = getWeeklyFocusMinutes(state);
  const totalMinutes = getTotalFocusMinutes(state);
  const completedTasks = state.tasks.filter((t) => t.completed).length;
  const totalTasks = state.tasks.length;
  const taskPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const streak = calculateOverallStreak(state);

  const tooltipStyle = {
    backgroundColor: isDark ? '#0B1020' : '#0F172A',
    border: '1px solid #334155',
    borderRadius: '10px',
    color: '#F8FAFC',
    fontSize: '12px',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          All metrics update automatically as you complete focus sessions, tasks, and habits.
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Weekly study time', value: formatMinutesAsHours(weeklyMinutes) },
          { label: 'Total logged focus', value: formatMinutesAsHours(totalMinutes) },
          { label: 'Task completion rate', value: `${taskPct}%` },
          { label: 'Current streak', value: `${streak} days` },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-5"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
            <p className="mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Weekly Study Hours Bar Chart */}
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-6">
          <div className="mb-5">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Weekly study hours
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Hours focused per day over the past 7 days</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklySeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1E2947' : '#E2E8F0'} vertical={false} />
                <XAxis dataKey="shortDay" axisLine={false} tickLine={false} tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }} unit="h" />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v ?? 0} hrs`, 'Focused']} />
                <Bar dataKey="hours" radius={[8, 8, 0, 0]} fill="#456BFF" maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Subject Distribution Donut */}
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-6">
          <div className="mb-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Subject distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Share of focused study minutes by subject</p>
          </div>

          {subjectData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              Log focus sessions to see your subject breakdown.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={subjectData}
                      dataKey="minutes"
                      nameKey="subject"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={76}
                      paddingAngle={3}
                    >
                      {subjectData.map((entry) => (
                        <Cell key={entry.subject} fill={SUBJECT_COLORS[entry.subject]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(v) => [`${v ?? 0} min`, 'Time']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2.5">
                {subjectData.map((item) => (
                  <div key={item.subject} className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: SUBJECT_COLORS[item.subject] }}
                      />
                      <span className="text-slate-700 dark:text-slate-200 truncate">{item.subject}</span>
                    </div>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {item.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 14-Day Productivity Trend */}
        <section className="lg:col-span-12 rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-6">
          <div className="mb-5">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              14-day focus trend
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Daily minutes across the past two weeks</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={biWeeklySeries} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A78BFA" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#456BFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1E2947' : '#E2E8F0'} vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }} unit="m" />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v ?? 0} min`, 'Focused']} />
                <Area type="monotone" dataKey="minutes" stroke="#7C3AED" strokeWidth={2.3} fill="url(#trendGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
