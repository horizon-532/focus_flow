import { motion } from 'framer-motion';
import { Award, Calendar, CheckCircle2, Clock, Flame, Lock, Target, Trophy } from 'lucide-react';
import { useFocusFlow } from '../context/FocusFlowContext';
import { ACHIEVEMENTS } from '../data/seedData';
import type { AchievementDefinition } from '../types/focusflow';
import { getAchievementProgressMap } from '../utils/metrics';

function renderBadgeIcon(iconKey: AchievementDefinition['iconKey'], className: string) {
  switch (iconKey) {
    case 'flame':
      return <Flame className={className} />;
    case 'target':
      return <Target className={className} />;
    case 'check':
      return <CheckCircle2 className={className} />;
    case 'clock':
      return <Clock className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'calendar':
      return <Calendar className={className} />;
    default:
      return <Award className={className} />;
  }
}

export function AchievementsPage() {
  const { state } = useFocusFlow();
  const progressMap = getAchievementProgressMap(state);
  const unlockedMap = new Map(state.unlockedAchievements.map((u) => [u.id, u.unlockedAt]));
  const unlockedCount = ACHIEVEMENTS.filter((a) => unlockedMap.has(a.id)).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Achievements
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Unlock badges automatically through consistent focus sessions, completed tasks, and daily streaks.
          </p>
        </div>
        <div className="font-mono text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-200">
          {unlockedCount} / {ACHIEVEMENTS.length} unlocked
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-5">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-medium text-slate-600 dark:text-slate-300">Milestone completion</span>
          <span className="font-mono tabular-nums text-[#456BFF] dark:text-[#38BDF8] font-semibold">
            {Math.round((unlockedCount / ACHIEVEMENTS.length) * 100)}%
          </span>
        </div>
        <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: unlockedCount / ACHIEVEMENTS.length }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: '0% 50%' }}
            className="h-full w-full rounded-full bg-gradient-to-r from-[#456BFF] via-[#A78BFA] to-[#38BDF8]"
          />
        </div>
      </div>

      {/* Achievement Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {ACHIEVEMENTS.map((def, idx) => {
          const unlockedAt = unlockedMap.get(def.id);
          const isUnlocked = Boolean(unlockedAt);
          const prog = progressMap[def.id] ?? { current: 0, target: 1, qualified: false };
          const pct = Math.min(100, Math.round((prog.current / Math.max(1, prog.target)) * 100));

          return (
            <motion.article
              key={def.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -3 }}
              className={`rounded-2xl border p-6 flex flex-col justify-between transition-shadow ${
                isUnlocked
                  ? 'bg-white dark:bg-[#121931] border-slate-200 dark:border-slate-700/80 shadow-sm hover:shadow-md'
                  : 'bg-slate-50/80 dark:bg-[#0E1529]/80 border-slate-200/70 dark:border-slate-800/80'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform ${
                      isUnlocked
                        ? 'text-white shadow-sm'
                        : 'bg-slate-200/80 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                    }`}
                    style={isUnlocked ? { backgroundColor: def.accentColor } : undefined}
                  >
                    {renderBadgeIcon(def.iconKey, 'w-5 h-5')}
                  </div>

                  {isUnlocked ? (
                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                      <Lock className="w-3 h-3" />
                      Locked
                    </span>
                  )}
                </div>

                <h2 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
                  {def.title}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {def.description}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{def.requirementLabel}</span>
                  <span className="font-mono tabular-nums">
                    {prog.current} / {prog.target}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: pct / 100 }}
                    transition={{ duration: 0.6, delay: 0.1 + idx * 0.04 }}
                    style={{
                      transformOrigin: '0% 50%',
                      backgroundColor: isUnlocked ? def.accentColor : '#94A3B8',
                    }}
                    className="h-full w-full rounded-full"
                  />
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}
