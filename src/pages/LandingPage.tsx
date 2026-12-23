import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  Check,
  CheckSquare,
  Flame,
  Menu,
  Moon,
  Presentation,
  Sun,
  Target,
  Timer,
  X,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip } from 'recharts';
import { FocusFlowLogo } from '../components/Logo';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { PomodoroTimerCard } from '../components/PomodoroTimerCard';
import { LoginModal } from '../components/LoginModal';
import { useFocusFlow } from '../context/FocusFlowContext';

const HERO_CHART_DATA = [
  { day: 'Mon', mins: 95 },
  { day: 'Tue', mins: 120 },
  { day: 'Wed', mins: 145 },
  { day: 'Thu', mins: 110 },
  { day: 'Fri', mins: 165 },
  { day: 'Sat', mins: 135 },
  { day: 'Sun', mins: 185 },
];

const WORKSPACE_IMAGE = '/src/assets/images/focusflow_study_workspace_1798021182858.jpg';

const FEATURES = [
  {
    id: 'planner',
    title: 'Smart Study Planner',
    description:
      'Block subjects into realistic daily and weekly timelines. Compare planned hours against actual focused study time.',
    icon: CalendarDays,
    span: 'lg:col-span-2',
    visual: (
      <div className="mt-6 grid grid-cols-3 gap-2.5">
        {[
          { time: '09:00', subject: 'Calculus', bar: 'w-full bg-[#456BFF]' },
          { time: '14:00', subject: 'Physics Lab', bar: 'w-4/5 bg-[#38BDF8]' },
          { time: '16:30', subject: 'Algorithms', bar: 'w-3/5 bg-[#A78BFA]' },
        ].map((slot) => (
          <div
            key={slot.time}
            className="rounded-xl bg-slate-50 dark:bg-[#0B1020] p-3 border border-slate-200/70 dark:border-slate-800"
          >
            <div className="text-xs font-mono tabular-nums text-slate-400">{slot.time}</div>
            <div className="mt-1 text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
              {slot.subject}
            </div>
            <div className="mt-2.5 h-1.5 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
              <div className={`h-full rounded-full ${slot.bar}`} />
            </div>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'timer',
    title: 'Pomodoro Focus Timer',
    description:
      'Structured 25/5/15 deep-work intervals with custom durations, fullscreen focus mode, and automatic session logging.',
    icon: Timer,
    span: 'lg:col-span-1',
    visual: (
      <div className="mt-6 flex items-center gap-4">
        <div className="relative w-14 h-14 shrink-0">
          <svg viewBox="0 0 48 48" className="-rotate-90 w-full h-full">
            <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="4" className="text-slate-200 dark:text-slate-800" />
            <circle cx="24" cy="24" r="20" fill="none" stroke="#456BFF" strokeWidth="4" strokeLinecap="round" strokeDasharray="125.6" strokeDashoffset="32" />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] font-semibold tabular-nums text-slate-800 dark:text-white">
            25m
          </span>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Distraction-free fullscreen room with optional audio chimes.
        </div>
      </div>
    ),
  },
  {
    id: 'tasks',
    title: 'Task Management',
    description:
      'Organize coursework by subject, priority, and due date. Filter instantly and check off milestones with crisp feedback.',
    icon: CheckSquare,
    span: 'lg:col-span-1',
    visual: (
      <div className="mt-6 space-y-2">
        {[
          { label: 'Calculus Problem Set 7', done: true },
          { label: 'BST Traversal Lab', done: false },
          { label: 'Modernist Poetry Outline', done: false },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-2.5 text-xs">
            <span
              className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 ${
                item.done
                  ? 'bg-[#456BFF] text-white'
                  : 'border border-slate-300 dark:border-slate-700'
              }`}
            >
              {item.done && <Check className="w-2.5 h-2.5" />}
            </span>
            <span className={item.done ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-300'}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'habits',
    title: 'Daily Habit Tracker',
    description:
      'Turn reading, practice problems, and active recall into automatic daily routines with live streak tracking.',
    icon: Flame,
    span: 'lg:col-span-1',
    visual: (
      <div className="mt-6">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
          <span>This week</span>
          <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">6 / 7 days</span>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {[true, true, true, false, true, true, true].map((done, idx) => (
            <div
              key={idx}
              className={`h-7 rounded-lg transition-colors ${
                done
                  ? 'bg-gradient-to-br from-[#456BFF] to-[#A78BFA]'
                  : 'bg-slate-200/70 dark:bg-slate-800'
              }`}
            />
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'analytics',
    title: 'Productivity Analytics',
    description:
      'Interactive charts automatically reflect your completed sessions, weekly study hours, and subject balance.',
    icon: BarChart3,
    span: 'lg:col-span-1',
    visual: (
      <div className="mt-6 flex items-end gap-1.5 h-12">
        {[35, 58, 46, 78, 65, 92, 74].map((h, i) => (
          <div
            key={i}
            style={{ height: `${h}%` }}
            className={`flex-1 rounded-t-md ${
              i === 5
                ? 'bg-[#456BFF]'
                : 'bg-[#456BFF]/25 dark:bg-[#456BFF]/40'
            }`}
          />
        ))}
      </div>
    ),
  },
  {
    id: 'goals',
    title: 'Goal Tracking & Milestones',
    description:
      'Set daily and weekly study targets and earn unlockable achievements as your consistency compounds.',
    icon: Target,
    span: 'lg:col-span-3',
    visual: (
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Daily study target', value: '3h / day', pct: 83, color: 'bg-[#456BFF]' },
          { label: 'Weekly focus goal', value: '15h / week', pct: 72, color: 'bg-[#38BDF8]' },
          { label: 'Achievement milestones', value: '4 of 6 unlocked', pct: 67, color: 'bg-[#A78BFA]' },
        ].map((row) => (
          <div key={row.label} className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-300 font-medium">{row.label}</span>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">{row.value}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
              <div style={{ width: `${row.pct}%` }} className={`h-full rounded-full ${row.color}`} />
            </div>
          </div>
        ))}
      </div>
    ),
  },
];

const HOW_IT_WORKS = [
  {
    num: '01',
    title: 'Plan Your Day',
    description:
      'Capture assignments, prioritize deadlines, and assign realistic study blocks across your week in under two minutes.',
  },
  {
    num: '02',
    title: 'Focus Without Distractions',
    description:
      'Launch the fullscreen Pomodoro Focus Room, pick your subject, and complete deep-work intervals without tab clutter.',
  },
  {
    num: '03',
    title: 'Track Your Progress',
    description:
      'Watch every completed session update your streaks, subject distribution charts, and academic achievements automatically.',
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const { state, toggleTheme, signInLocal, pushToast } = useFocusFlow();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<'contact' | 'privacy' | null>(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleLoginSubmit = (name: string, email: string) => {
    signInLocal(name, email);
    navigate('/app');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1020] text-[#111827] dark:text-slate-100 overflow-x-clip">
      {/* Subtle Ambient Background Gradient */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden -z-0">
        <div className="ambient-drift absolute -top-36 -left-24 w-[560px] h-[560px] rounded-full bg-[#456BFF]/10 dark:bg-[#456BFF]/15 blur-[110px]" />
        <div className="ambient-drift-delayed absolute top-24 -right-32 w-[520px] h-[520px] rounded-full bg-[#A78BFA]/12 dark:bg-[#A78BFA]/14 blur-[110px]" />
      </div>

      {/* Sticky 3-Zone Top Navigation Bar */}
      <header
        className={`sticky top-0 z-40 transition-all duration-200 ${
          scrolled
            ? 'glass-nav border-b border-slate-200/80 dark:border-slate-800/80'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <Link to="/" className="shrink-0 focus-visible:outline-2 focus-visible:outline-[#456BFF] rounded-lg">
            <FocusFlowLogo size="md" />
          </Link>

          {/* Zone 2: Clean single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <button
              type="button"
              onClick={() => scrollToSection('home')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              About
            </button>
          </nav>

          {/* Zone 3: Actions */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${state.settings.theme === 'dark' ? 'light' : 'dark'} mode`}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors"
            >
              {state.settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className="px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Log In
            </button>
            <Link
              to="/app"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#456BFF] hover:bg-[#3558EE] text-white text-sm font-medium shadow-sm transition-colors whitespace-nowrap shrink-0"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300"
            >
              {state.settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="p-2 rounded-lg text-slate-700 dark:text-slate-200"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="md:hidden glass-nav border-b border-slate-200 dark:border-slate-800 px-5 py-4 space-y-3"
            >
              {[
                { label: 'Home', id: 'home' },
                { label: 'Features', id: 'features' },
                { label: 'How It Works', id: 'how-it-works' },
                { label: 'About', id: 'about' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="block w-full text-left py-2 text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  {item.label}
                </button>
              ))}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setLoginOpen(true);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Log In
                </button>
                <Link
                  to="/app"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#456BFF] text-white text-sm font-medium text-center"
                >
                  Get Started
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="relative z-10">
        {/* B. HERO SECTION */}
        <section id="home" className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 pb-20 lg:pt-20 lg:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 space-y-6">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="text-sm font-medium text-[#456BFF] dark:text-[#38BDF8]"
              >
                Focus Better. Achieve More. · Your study life, perfectly organized.
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="font-display font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.06]"
                style={{ fontSize: 'clamp(2.5rem, 5vw, 4.15rem)', textWrap: 'balance' }}
              >
                Stop Scrolling. Start Achieving.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl"
              >
                Your ultimate study companion. Plan your day, eliminate distractions, track progress and turn your academic goals into achievements.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap items-center gap-3.5 pt-2"
              >
                <Link
                  to="/app"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#456BFF] hover:bg-[#3558EE] text-white font-medium text-sm sm:text-base shadow-md shadow-[#456BFF]/20 transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0"
                >
                  Start Your Journey
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#121931] hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-100 font-medium text-sm sm:text-base transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Features
                </button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.34 }}
                className="pt-2 flex items-center gap-4 text-xs sm:text-sm text-slate-500 dark:text-slate-400"
              >
                <Link
                  to="/present"
                  className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200 hover:text-[#456BFF] dark:hover:text-[#38BDF8] transition-colors"
                >
                  <Presentation className="w-4 h-4" />
                  Launch Seminar Presentation Mode
                </Link>
                <span aria-hidden="true">·</span>
                <span>Local-first, works offline</span>
              </motion.div>
            </div>

            {/* Right Animated Dashboard Preview */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative"
            >
              {/* Main Preview Shell */}
              <div className="glass-card rounded-2xl border border-slate-200/90 dark:border-slate-700/80 shadow-2xl shadow-slate-900/10 dark:shadow-black/40 p-5 sm:p-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-200/70 dark:border-slate-800">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Preview · Sample study workspace</p>
                    <p className="font-display font-semibold text-slate-900 dark:text-white">Today&apos;s Focus Overview</p>
                  </div>
                  <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    Goal: 3h 00m
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                  {/* Circular Mini Focus Timer */}
                  <div className="sm:col-span-5 flex flex-col items-center justify-center rounded-xl bg-slate-50 dark:bg-[#0B1020] p-4 border border-slate-200/60 dark:border-slate-800">
                    <div className="relative w-28 h-28">
                      <svg viewBox="0 0 100 100" className="-rotate-90 w-full h-full">
                        <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-200 dark:text-slate-800" />
                        <motion.circle
                          cx="50"
                          cy="50"
                          r="42"
                          fill="none"
                          stroke="#456BFF"
                          strokeWidth="8"
                          strokeLinecap="round"
                          strokeDasharray={264}
                          initial={{ strokeDashoffset: 264 }}
                          animate={{ strokeDashoffset: 68 }}
                          transition={{ duration: 1.4, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-white">18:42</span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">Focus</span>
                      </div>
                    </div>
                    <p className="mt-2.5 text-xs font-medium text-slate-700 dark:text-slate-300">Calculus Set 7</p>
                  </div>

                  {/* Right Progress + Mini Chart */}
                  <div className="sm:col-span-7 space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-medium text-slate-700 dark:text-slate-200">Daily study progress</span>
                        <span className="font-mono tabular-nums text-[#456BFF] dark:text-[#38BDF8] font-semibold">135 / 180m</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 0.75 }}
                          transition={{ duration: 1.1, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
                          style={{ transformOrigin: '0% 50%' }}
                          className="h-full w-full rounded-full bg-gradient-to-r from-[#456BFF] to-[#38BDF8]"
                        />
                      </div>
                    </div>

                    <div className="h-28 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={HERO_CHART_DATA} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
                          <defs>
                            <linearGradient id="heroAreaFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#456BFF" stopOpacity={0.28} />
                              <stop offset="95%" stopColor="#456BFF" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#0F172A',
                              border: 'none',
                              borderRadius: '8px',
                              color: '#F8FAFC',
                              fontSize: '12px',
                              padding: '6px 10px',
                            }}
                            formatter={(v) => [`${v ?? 0} min`, 'Focused']}
                          />
                          <Area
                            type="monotone"
                            dataKey="mins"
                            stroke="#456BFF"
                            strokeWidth={2.2}
                            fill="url(#heroAreaFill)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Task Completion Strip */}
                <div className="mt-4 pt-4 border-t border-slate-200/70 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { title: 'Electromagnetism Notes', meta: 'Physics · Done', done: true },
                    { title: 'Algorithms Lab Prep', meta: 'Computer Science · 45m', done: false },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 bg-slate-50 dark:bg-[#0B1020] border border-slate-200/60 dark:border-slate-800"
                    >
                      <span
                        className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 ${
                          item.done
                            ? 'bg-[#456BFF] text-white'
                            : 'border border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {item.done && <Check className="w-2.5 h-2.5" />}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">{item.title}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{item.meta}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Floating Accent Card (Desktop only for clean breathing room) */}
              <motion.div
                animate={{ y: [0, -7, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden sm:flex items-center gap-3 absolute -top-5 -right-4 rounded-xl bg-white dark:bg-[#161F3B] border border-slate-200 dark:border-slate-700 shadow-lg px-4 py-2.5"
              >
                <Flame className="w-4 h-4 text-amber-500 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white font-mono tabular-nums">7-Day Streak</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Sample activity</p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* C. ILLUSTRATIVE DEMONSTRATION METRICS */}
        <section className="border-y border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-[#121931]/50">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-6">
              Illustrative demonstration metrics from a sample semester workspace
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { label: 'Focus sessions completed', value: 48, suffix: '' },
                { label: 'Focused study hours', value: 24.5, suffix: 'h', decimals: 1 },
                { label: 'Daily goals reached', value: 18, suffix: '' },
                { label: 'Tasks completed on time', value: 64, suffix: '' },
              ].map((stat) => (
                <div key={stat.label} className="space-y-1">
                  <div className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                    <AnimatedCounter
                      value={stat.value}
                      suffix={stat.suffix}
                      decimals={stat.decimals ?? 0}
                    />
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* D. FEATURE SHOWCASE (Bento Grid) */}
        <section id="features" className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28">
          <div className="max-w-2xl mb-12">
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Everything needed for deep, calm academic momentum
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Six connected tools designed to replace scattered notebooks, timers, and to-do apps with one cohesive workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.article
                  key={feat.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ y: -3 }}
                  className={`${feat.span} rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-6 flex flex-col justify-between transition-shadow hover:shadow-lg hover:shadow-slate-900/5 dark:hover:shadow-black/30`}
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#456BFF]/12 to-[#A78BFA]/15 dark:from-[#456BFF]/25 dark:to-[#A78BFA]/20 flex items-center justify-center text-[#456BFF] dark:text-[#38BDF8]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                  {feat.visual}
                </motion.article>
              );
            })}
          </div>
        </section>

        {/* E. HOW IT WORKS */}
        <section id="how-it-works" className="bg-white dark:bg-[#0E1529] border-y border-slate-200/80 dark:border-slate-800/80">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
            <div className="max-w-2xl mb-14">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                How FocusFlow works
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                A simple daily rhythm built to keep stress low and consistency high.
              </p>
            </div>

            <div className="relative grid grid-cols-1 md:grid-cols-3 gap-10">
              {/* Connecting line on desktop */}
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: '0% 50%' }}
                aria-hidden="true"
                className="hidden md:block absolute top-6 left-[10%] right-[10%] h-px bg-gradient-to-r from-[#456BFF]/40 via-[#A78BFA]/60 to-[#38BDF8]/40"
              />

              {HOW_IT_WORKS.map((step, i) => (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.45, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="relative"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#456BFF] text-white font-mono font-semibold text-sm flex items-center justify-center shadow-sm mb-5 relative z-10">
                    {step.num}
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {step.num}. {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    {step.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* F. INTERACTIVE POMODORO DEMO */}
        <section id="preview" className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28">
          <div className="rounded-3xl bg-white dark:bg-[#121931] border border-slate-200 dark:border-slate-800 p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-sm font-medium text-[#456BFF] dark:text-[#38BDF8]">
                Live interactive preview
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                Try the Focus Timer right now
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg">
                Switch between 25-minute deep focus, 5-minute short breaks, and 15-minute long breaks. Inside the dashboard, every completed session automatically updates your daily goal and charts.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/app/focus"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  Open Full Focus Room
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center">
              <PomodoroTimerCard
                compact
                soundEnabled={state.settings.timer.soundEnabled}
                onCompleteSession={(mode, minutes) => {
                  pushToast({
                    title: `${mode === 'focus' ? 'Demo focus session' : 'Break'} finished`,
                    description: `${minutes} minute interval complete.`,
                    tone: 'success',
                  });
                }}
              />
            </div>
          </div>
        </section>

        {/* ABOUT & STUDY PHILOSOPHY */}
        <section id="about" className="max-w-7xl mx-auto px-5 sm:px-8 pb-20 lg:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 min-h-[300px]">
              {!imageError ? (
                <img
                  src={WORKSPACE_IMAGE}
                  alt="Calm modern student study desk bathed in cool natural daylight"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-10 bg-gradient-to-br from-[#456BFF]/10 to-[#A78BFA]/15 text-slate-600 dark:text-slate-300">
                  <FocusFlowLogo size="lg" />
                  <p className="mt-3 text-sm">Calm spaces build focused minds.</p>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 flex flex-col justify-center space-y-5">
              <p className="text-sm font-medium text-[#456BFF] dark:text-[#38BDF8]">About FocusFlow</p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Built for how students actually study
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Most productivity tools feel like enterprise spreadsheets or noisy gamified clutter. FocusFlow brings together clean typography, calm visual hierarchy, and reliable local-first tools so you spend less time managing tasks and more time learning.
              </p>
              <div className="pt-2 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#456BFF] dark:text-[#38BDF8] shrink-0" />
                  <span>Instant browser persistence via LocalStorage</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#456BFF] dark:text-[#38BDF8] shrink-0" />
                  <span>Light and Midnight dark mode built in</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#456BFF] dark:text-[#38BDF8] shrink-0" />
                  <span>Dedicated projector-ready Presentation Mode</span>
                </div>
              </div>
              <div className="pt-3">
                <Link
                  to="/present"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#121931] hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium text-slate-800 dark:text-slate-100 transition-colors"
                >
                  <Presentation className="w-4 h-4 text-[#456BFF] dark:text-[#38BDF8]" />
                  Open Presentation Mode
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* G. FINAL CTA */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20 lg:pb-28">
          <div className="relative overflow-hidden rounded-3xl bg-slate-900 dark:bg-[#121931] text-white px-8 py-14 sm:px-14 sm:py-20 text-center border border-slate-800">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[560px] h-[300px] rounded-full bg-gradient-to-r from-[#456BFF]/35 via-[#A78BFA]/30 to-[#38BDF8]/30 blur-[80px]"
            />
            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <h2
                className="font-display text-3xl sm:text-5xl font-bold tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Your Next Productive Day Starts Here.
              </h2>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
                Build better habits, stay focused and make every study session count.
              </p>
              <div className="pt-3 flex flex-wrap justify-center gap-3.5">
                <Link
                  to="/app"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#456BFF] hover:bg-[#3558EE] text-white font-medium text-sm sm:text-base shadow-lg shadow-[#456BFF]/25 transition-colors"
                >
                  Get Started Now
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* H. FOOTER */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1020]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <FocusFlowLogo size="sm" />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Focus Better. Achieve More. · © {new Date().getFullYear()} FocusFlow.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600 dark:text-slate-400">
            <button type="button" onClick={() => scrollToSection('about')} className="hover:text-slate-900 dark:hover:text-white transition-colors">
              About
            </button>
            <button type="button" onClick={() => scrollToSection('features')} className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Features
            </button>
            <button type="button" onClick={() => setInfoModal('contact')} className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Contact
            </button>
            <button type="button" onClick={() => setInfoModal('privacy')} className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Privacy Policy
            </button>
          </div>
        </div>
      </footer>

      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSubmit={handleLoginSubmit}
        defaultName={state.settings.studentName}
        defaultEmail={state.settings.email}
      />

      {/* Info Modal for Contact & Privacy */}
      <AnimatePresence>
        {infoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setInfoModal(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-white dark:bg-[#121931] border border-slate-200 dark:border-slate-700 p-6 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {infoModal === 'contact' ? 'Contact FocusFlow' : 'Privacy Policy'}
                </h3>
                <button
                  type="button"
                  onClick={() => setInfoModal(null)}
                  aria-label="Close dialog"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {infoModal === 'contact' ? (
                <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  <p>Have feedback or want to showcase FocusFlow at your campus seminar?</p>
                  <p className="font-medium text-slate-900 dark:text-white pt-1">hello@focusflow.app</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    FocusFlow Student Productivity Initiative · Demonstration edition.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  <p>
                    FocusFlow is local-first. Every task, focus session, habit record, and preference is stored strictly in your browser&apos;s LocalStorage.
                  </p>
                  <p>
                    No personal study data is transmitted to external servers or third-party trackers. You can export or clear your local workspace anytime from Settings.
                  </p>
                </div>
              )}
              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => setInfoModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-medium"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
