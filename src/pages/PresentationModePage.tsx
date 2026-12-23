import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  CalendarDays,
  Check,
  CheckSquare,
  Flame,
  Pause,
  Play,
  Target,
  Timer,
  X,
} from 'lucide-react';
import {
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
import { FocusFlowLogo } from '../components/Logo';
import { PomodoroTimerCard } from '../components/PomodoroTimerCard';
import { useFocusFlow } from '../context/FocusFlowContext';

const WORKSPACE_IMAGE = '/src/assets/images/focusflow_study_workspace_1798021182858.jpg';

const SAMPLE_WEEK_HOURS = [
  { day: 'Mon', hours: 1.5 },
  { day: 'Tue', hours: 2.0 },
  { day: 'Wed', hours: 2.4 },
  { day: 'Thu', hours: 1.8 },
  { day: 'Fri', hours: 2.8 },
  { day: 'Sat', hours: 2.1 },
  { day: 'Sun', hours: 3.1 },
];

const SAMPLE_SUBJECTS = [
  { name: 'Mathematics', value: 32, color: '#456BFF' },
  { name: 'Computer Science', value: 24, color: '#7C3AED' },
  { name: 'Physics', value: 19, color: '#38BDF8' },
  { name: 'Literature', value: 14, color: '#EC4899' },
  { name: 'Biology', value: 11, color: '#10B981' },
];

const SAMPLE_TASKS = [
  { title: 'Solve Calculus Problem Set 7', subject: 'Mathematics', priority: 'High', done: true },
  { title: 'Summarize Electromagnetic Waves Lecture', subject: 'Physics', priority: 'High', done: true },
  { title: 'Implement BST Traversal Lab', subject: 'Computer Science', priority: 'Medium', done: false },
  { title: 'Outline Modernist Poetry Essay', subject: 'Literature', priority: 'Medium', done: false },
];

const TOTAL_SLIDES = 6;

export function PresentationModePage() {
  const navigate = useNavigate();
  const { pushToast } = useFocusFlow();
  const [slide, setSlide] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const nextSlide = useCallback(() => {
    setSlide((s) => (s + 1) % TOTAL_SLIDES);
  }, []);

  const prevSlide = useCallback(() => {
    setSlide((s) => (s - 1 + TOTAL_SLIDES) % TOTAL_SLIDES);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide();
      } else if (e.key === 'Escape') {
        navigate('/app');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nextSlide, prevSlide, navigate]);

  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(nextSlide, 7000);
    return () => window.clearInterval(id);
  }, [autoPlay, nextSlide]);

  return (
    <div className="min-h-screen bg-[#0B1020] text-slate-100 flex flex-col justify-between relative overflow-hidden">
      {/* Subtle Ambient Stage Lighting */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="ambient-drift absolute -top-40 left-1/4 w-[620px] h-[620px] rounded-full bg-[#456BFF]/18 blur-[130px]" />
        <div className="ambient-drift-delayed absolute -bottom-48 right-1/4 w-[580px] h-[580px] rounded-full bg-[#A78BFA]/15 blur-[130px]" />
      </div>

      {/* Minimal Top Bar */}
      <header className="relative z-20 h-16 px-6 sm:px-10 flex items-center justify-between border-b border-slate-800/70 bg-[#0B1020]/70 backdrop-blur-md">
        <Link to="/" className="shrink-0">
          <FocusFlowLogo size="sm" className="[&_span]:text-white" />
        </Link>

        <div className="hidden sm:flex items-center gap-3 text-xs text-slate-400">
          <span>Seminar Presentation Mode</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-slate-200">
            Slide {String(slide + 1).padStart(2, '0')} / {String(TOTAL_SLIDES).padStart(2, '0')}
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700/80 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors"
          >
            {autoPlay ? <Pause className="w-3.5 h-3.5 text-[#38BDF8]" /> : <Play className="w-3.5 h-3.5" />}
            {autoPlay ? 'Pause' : 'Auto-Play'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/app')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700/80 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Exit
          </button>
        </div>
      </header>

      {/* Main Slide Stage */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-6 sm:px-12 py-10">
        <div className="w-full max-w-6xl">
          <AnimatePresence mode="wait">
            {slide === 0 && (
              <motion.section
                key="slide-0"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
              >
                <div className="lg:col-span-6 space-y-6">
                  <p className="text-sm font-medium text-[#38BDF8]">
                    Student Productivity Platform · Seminar Showcase
                  </p>
                  <h1
                    className="font-display font-extrabold tracking-tight text-white leading-[1.05]"
                    style={{ fontSize: 'clamp(2.75rem, 5.5vw, 4.75rem)', textWrap: 'balance' }}
                  >
                    Focus Better. Achieve More.
                  </h1>
                  <p className="text-lg sm:text-xl text-slate-300 leading-relaxed max-w-xl">
                    FocusFlow brings planning, deep focus timers, habit consistency, and live analytics into one calm workspace built for students.
                  </p>
                </div>

                <div className="lg:col-span-6">
                  <div className="rounded-3xl overflow-hidden border border-slate-700/80 shadow-2xl aspect-[16/10] bg-slate-900">
                    {!imgFailed ? (
                      <img
                        src={WORKSPACE_IMAGE}
                        alt="Minimalist modern student study desk"
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#456BFF]/30 to-[#A78BFA]/20">
                        <FocusFlowLogo size="lg" className="[&_span]:text-white" />
                      </div>
                    )}
                  </div>
                </div>
              </motion.section>
            )}

            {slide === 1 && (
              <motion.section
                key="slide-1"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-10"
              >
                <div className="max-w-3xl">
                  <p className="text-sm font-medium text-[#38BDF8]">01. Platform Overview</p>
                  <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
                    Six connected tools replacing study clutter
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {[
                    { icon: CalendarDays, title: 'Smart Study Planner', text: 'Schedule subjects across daily and weekly calendars with planned vs. actual tracking.' },
                    { icon: Timer, title: 'Pomodoro Focus Room', text: 'Deep work countdown timer with fullscreen mode, custom intervals, and audio cues.' },
                    { icon: CheckSquare, title: 'Task Management', text: 'Create, edit, prioritize, and filter academic assignments across every subject.' },
                    { icon: Flame, title: 'Daily Habit Tracker', text: 'Build sustainable routines with 7-day check-in matrices and live streak counters.' },
                    { icon: BarChart3, title: 'Productivity Analytics', text: 'Real-time charts generated directly from recorded study sessions and tasks.' },
                    { icon: Award, title: 'Goal Milestones', text: 'Unlock achievement badges automatically as consistency compounds over time.' },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="rounded-2xl bg-[#121931]/90 border border-slate-700/70 p-6 space-y-3"
                      >
                        <div className="w-11 h-11 rounded-xl bg-[#456BFF]/20 text-[#38BDF8] flex items-center justify-center">
                          <Icon className="w-5 h-5" />
                        </div>
                        <h3 className="font-display text-lg font-bold text-white">{item.title}</h3>
                        <p className="text-sm text-slate-300 leading-relaxed">{item.text}</p>
                      </div>
                    );
                  })}
                </div>
              </motion.section>
            )}

            {slide === 2 && (
              <motion.section
                key="slide-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
              >
                <div className="lg:col-span-5 space-y-5">
                  <p className="text-sm font-medium text-[#38BDF8]">02. Live Stage Demo</p>
                  <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
                    Focus Without Distractions
                  </h2>
                  <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
                    Try the Pomodoro timer live on stage. Switch modes between Focus, Short Break, and Long Break, or press Start to see smooth animated ring progress.
                  </p>
                  <div className="pt-2 space-y-2 text-sm text-slate-400">
                    <p>· 25-minute deep focus intervals</p>
                    <p>· 5-minute short recovery breaks</p>
                    <p>· 15-minute long recharge breaks</p>
                  </div>
                </div>

                <div className="lg:col-span-7 flex justify-center">
                  <div className="rounded-3xl bg-[#121931]/90 border border-slate-700/80 p-8 sm:p-10 shadow-2xl">
                    <PomodoroTimerCard
                      onCompleteSession={(mode, mins) =>
                        pushToast({
                          title: `Presentation demo ${mode} complete`,
                          description: `${mins}m interval logged.`,
                          tone: 'success',
                        })
                      }
                    />
                  </div>
                </div>
              </motion.section>
            )}

            {slide === 3 && (
              <motion.section
                key="slide-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-8"
              >
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[#38BDF8]">03. Tasks & Consistency · Sample Data</p>
                    <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
                      Organize every deadline clearly
                    </h2>
                  </div>
                  <p className="text-xs text-slate-400">Sample demonstration data shown for presentation</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 rounded-2xl bg-[#121931]/90 border border-slate-700/70 divide-y divide-slate-800">
                    {SAMPLE_TASKS.map((t) => (
                      <div key={t.title} className="p-5 flex items-center gap-4">
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                            t.done ? 'bg-[#456BFF] text-white' : 'border border-slate-600'
                          }`}
                        >
                          {t.done && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className={`text-base font-semibold ${t.done ? 'line-through text-slate-400' : 'text-white'}`}>
                            {t.title}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {t.subject} · {t.priority} priority
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="lg:col-span-5 rounded-2xl bg-[#121931]/90 border border-slate-700/70 p-6 space-y-5">
                    <h3 className="font-display text-lg font-bold text-white">Sample Habit Streaks</h3>
                    {[
                      { label: 'Mathematics Practice', days: 7, pct: 100 },
                      { label: 'Daily Reading', days: 6, pct: 86 },
                      { label: 'Active Recall Revision', days: 5, pct: 71 },
                    ].map((h) => (
                      <div key={h.label} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-200 font-medium">{h.label}</span>
                          <span className="font-mono tabular-nums text-amber-400">{h.days}-day streak</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div style={{ width: `${h.pct}%` }} className="h-full rounded-full bg-gradient-to-r from-[#456BFF] to-[#38BDF8]" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.section>
            )}

            {slide === 4 && (
              <motion.section
                key="slide-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-8"
              >
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[#38BDF8]">04. Progress Analytics · Sample Data</p>
                    <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
                      Turn study effort into visible progress
                    </h2>
                  </div>
                  <p className="text-xs text-slate-400">Sample demonstration data shown for presentation</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 rounded-2xl bg-[#121931]/90 border border-slate-700/70 p-6">
                    <h3 className="font-display text-base font-bold text-white mb-4">Weekly Focus Hours (Sample)</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={SAMPLE_WEEK_HOURS} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1E2947" vertical={false} />
                          <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12 }} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12 }} unit="h" />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#0B1020', border: '1px solid #334155', borderRadius: '10px', color: '#fff', fontSize: '12px' }}
                            formatter={(v) => [`${v ?? 0} hrs`, 'Focused']}
                          />
                          <Bar dataKey="hours" fill="#456BFF" radius={[8, 8, 0, 0]} maxBarSize={44} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="lg:col-span-5 rounded-2xl bg-[#121931]/90 border border-slate-700/70 p-6">
                    <h3 className="font-display text-base font-bold text-white mb-4">Subject Balance (Sample)</h3>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={SAMPLE_SUBJECTS}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={48}
                            outerRadius={74}
                            paddingAngle={3}
                          >
                            {SAMPLE_SUBJECTS.map((entry) => (
                              <Cell key={entry.name} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{ backgroundColor: '#0B1020', border: '1px solid #334155', borderRadius: '10px', color: '#fff', fontSize: '12px' }}
                            formatter={(v) => [`${v ?? 0}%`, 'Share']}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      {SAMPLE_SUBJECTS.map((s) => (
                        <div key={s.name} className="flex items-center gap-2 text-slate-300">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                          <span className="truncate">{s.name}</span>
                          <span className="ml-auto font-mono tabular-nums text-slate-400">{s.value}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.section>
            )}

            {slide === 5 && (
              <motion.section
                key="slide-5"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="text-center max-w-3xl mx-auto space-y-6 py-8"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#456BFF]/20 text-[#38BDF8] mx-auto">
                  <Target className="w-7 h-7" />
                </div>
                <h2
                  className="font-display font-extrabold tracking-tight text-white leading-[1.08]"
                  style={{ fontSize: 'clamp(2.25rem, 5vw, 4rem)', textWrap: 'balance' }}
                >
                  Your Next Productive Day Starts Here.
                </h2>
                <p className="text-lg text-slate-300 leading-relaxed">
                  Explore the full interactive FocusFlow dashboard—create real tasks, start focus sessions, track habits, and keep every preference saved locally in your browser.
                </p>
                <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
                  <Link
                    to="/app"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#456BFF] hover:bg-[#3558EE] text-white font-medium text-base transition-colors"
                  >
                    Open Live Dashboard
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSlide(0)}
                    className="px-6 py-3.5 rounded-xl border border-slate-700 text-slate-200 hover:bg-slate-800 font-medium text-base transition-colors"
                  >
                    Restart Slides
                  </button>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Bottom Slide Controls */}
      <footer className="relative z-20 h-18 px-6 sm:px-10 border-t border-slate-800/70 bg-[#0B1020]/70 backdrop-blur-md flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={prevSlide}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700/80 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Previous
        </button>

        <div className="flex items-center gap-2" role="tablist" aria-label="Presentation slides">
          {Array.from({ length: TOTAL_SLIDES }).map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={slide === i}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setSlide(i)}
              className={`h-2 rounded-full transition-all ${
                slide === i
                  ? 'w-8 bg-[#456BFF]'
                  : 'w-2 bg-slate-700 hover:bg-slate-500'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={nextSlide}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#456BFF] hover:bg-[#3558EE] text-white text-sm font-medium transition-colors"
        >
          Next
          <ArrowRight className="w-4 h-4" />
        </button>
      </footer>
    </div>
  );
}
