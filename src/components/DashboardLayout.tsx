import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BarChart3,
  CalendarDays,
  CheckSquare,
  Flame,
  Home,
  LayoutDashboard,
  Menu,
  Mic,
  Moon,
  Presentation,
  Settings,
  Sun,
  Timer,
  X,
} from 'lucide-react';
import { FocusFlowLogo } from './Logo';
import { VoiceAssistantDrawer } from './VoiceAssistantDrawer';
import { useFocusFlow } from '../context/FocusFlowContext';

const AVATAR_URL = '/src/assets/images/focusflow_student_avatar_1798021184277.jpg';

const NAV_ITEMS = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/focus', label: 'Focus Room', icon: Timer, end: false },
  { to: '/app/tasks', label: 'My Tasks', icon: CheckSquare, end: false },
  { to: '/app/planner', label: 'Study Planner', icon: CalendarDays, end: false },
  { to: '/app/habits', label: 'Habit Tracker', icon: Flame, end: false },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3, end: false },
  { to: '/app/achievements', label: 'Achievements', icon: Award, end: false },
  { to: '/app/settings', label: 'Settings', icon: Settings, end: false },
];

export function DashboardLayout() {
  const { state, toggleTheme, voiceOpen, setVoiceOpen } = useFocusFlow();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const currentNav =
    NAV_ITEMS.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    ) ?? NAV_ITEMS[0];

  const initials = state.settings.studentName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const renderNavLinks = (onClick?: () => void) => (
    <nav aria-label="Dashboard navigation" className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClick}
            className={({ isActive }) =>
              `relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'text-[#456BFF] dark:text-white bg-[#456BFF]/10 dark:bg-[#456BFF]/22'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`w-4.5 h-4.5 shrink-0 ${
                    isActive ? 'text-[#456BFF] dark:text-[#38BDF8]' : ''
                  }`}
                />
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B1020] text-[#111827] dark:text-slate-100">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#0E1529] sticky top-0 h-screen">
        <div className="h-16 px-5 flex items-center border-b border-slate-200/70 dark:border-slate-800/70">
          <Link to="/">
            <FocusFlowLogo size="md" />
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3.5 py-5">{renderNavLinks()}</div>

        <div className="p-3.5 border-t border-slate-200/70 dark:border-slate-800/70 space-y-2">
          <button
            type="button"
            onClick={() => setVoiceOpen(true)}
            className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-xl bg-[#456BFF] hover:bg-[#3558EE] text-white text-sm font-medium transition-colors whitespace-nowrap"
          >
            <Mic className="w-4 h-4 shrink-0" />
            Voice AI Assistant
          </button>
          <Link
            to="/present"
            className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-sm font-medium hover:opacity-92 transition-opacity whitespace-nowrap"
          >
            <Presentation className="w-4 h-4 shrink-0" />
            Presentation Mode
          </Link>
          <Link
            to="/"
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
          >
            <Home className="w-3.5 h-3.5 shrink-0" />
            Back to Landing Page
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          >
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-68 max-w-[82vw] h-full bg-white dark:bg-[#0E1529] border-r border-slate-200 dark:border-slate-800 flex flex-col"
            >
              <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200/70 dark:border-slate-800/70">
                <Link to="/" onClick={() => setSidebarOpen(false)}>
                  <FocusFlowLogo size="md" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close sidebar"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-3.5 py-5">
                {renderNavLinks(() => setSidebarOpen(false))}
              </div>
              <div className="p-3.5 border-t border-slate-200/70 dark:border-slate-800/70 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setSidebarOpen(false);
                    setVoiceOpen(true);
                  }}
                  className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-xl bg-[#456BFF] text-white text-sm font-medium"
                >
                  <Mic className="w-4 h-4" />
                  Voice AI Assistant
                </button>
                <Link
                  to="/present"
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-sm font-medium"
                >
                  <Presentation className="w-4 h-4" />
                  Presentation Mode
                </Link>
                <Link
                  to="/"
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-500 dark:text-slate-400"
                >
                  <Home className="w-3.5 h-3.5" />
                  Back to Landing Page
                </Link>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 glass-nav border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500">FocusFlow</span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700">/</span>
              <span className="font-display font-semibold text-slate-900 dark:text-white truncate">
                {currentNav.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <Link
              to="/present"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#121931] hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <Presentation className="w-3.5 h-3.5 text-[#456BFF] dark:text-[#38BDF8]" />
              Presentation Mode
            </Link>

            <button
              type="button"
              onClick={() => setVoiceOpen(true)}
              aria-label="Open FocusFlow Voice AI"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#121931] hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <Mic className="w-3.5 h-3.5 text-[#456BFF] dark:text-[#38BDF8]" />
              <span className="hidden sm:inline">Voice AI</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${state.settings.theme === 'dark' ? 'light' : 'dark'} mode`}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors"
            >
              {state.settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <Link
              to="/app/settings"
              className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl hover:bg-slate-200/50 dark:hover:bg-slate-800/70 transition-colors shrink-0"
              title="Open profile & settings"
            >
              {!avatarFailed ? (
                <img
                  src={AVATAR_URL}
                  alt={state.settings.studentName}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#456BFF]/15 text-[#456BFF] dark:text-[#38BDF8] font-display font-semibold text-xs flex items-center justify-center">
                  {initials || 'ST'}
                </div>
              )}
              <span className="hidden md:inline text-sm font-medium text-slate-700 dark:text-slate-200 max-w-[140px] truncate">
                {state.settings.studentName}
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {/* Floating Push-to-Talk Voice AI Trigger */}
      {!voiceOpen && (
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setVoiceOpen(true)}
          aria-label="Open FocusFlow Voice AI Assistant"
          title="FocusFlow Voice AI"
          className="fixed bottom-5 right-5 z-40 w-13 h-13 rounded-full bg-gradient-to-br from-[#456BFF] via-[#6C7CFF] to-[#38BDF8] text-white shadow-lg shadow-[#456BFF]/30 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#456BFF]"
        >
          <Mic className="w-5.5 h-5.5" />
        </motion.button>
      )}

      <VoiceAssistantDrawer />
    </div>
  );
}
