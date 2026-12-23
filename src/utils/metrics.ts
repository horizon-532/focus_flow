import { formatDateKey, getRelativeDateKey } from '../data/seedData';
import type { AppState, HabitItem, Subject } from '../types/focusflow';

export function calculateHabitStreak(habit: HabitItem): number {
  const dateSet = new Set(habit.completedDates);
  const todayKey = getRelativeDateKey(0);
  const yesterdayKey = getRelativeDateKey(-1);

  let offset = dateSet.has(todayKey) ? 0 : dateSet.has(yesterdayKey) ? -1 : 1;
  if (offset === 1) return 0;

  let streak = 0;
  while (dateSet.has(getRelativeDateKey(offset))) {
    streak += 1;
    offset -= 1;
  }
  return streak;
}

export function getActiveStudyDays(state: AppState): Set<string> {
  const days = new Set<string>();
  state.focusHistory.forEach((f) => {
    if (f.mode === 'focus') days.add(f.date);
  });
  state.habits.forEach((h) => {
    h.completedDates.forEach((d) => days.add(d));
  });
  state.tasks.forEach((t) => {
    if (t.completed && t.completedAt) {
      days.add(formatDateKey(new Date(t.completedAt)));
    }
  });
  state.studySessions.forEach((s) => {
    if (s.completed && s.actualMinutes > 0) days.add(s.date);
  });
  return days;
}

export function calculateOverallStreak(state: AppState): number {
  const activeDays = getActiveStudyDays(state);
  const todayKey = getRelativeDateKey(0);
  const yesterdayKey = getRelativeDateKey(-1);

  let offset = activeDays.has(todayKey) ? 0 : activeDays.has(yesterdayKey) ? -1 : 1;
  if (offset === 1) return 0;

  let streak = 0;
  while (activeDays.has(getRelativeDateKey(offset))) {
    streak += 1;
    offset -= 1;
  }
  return streak;
}

export function getTodayFocusMinutes(state: AppState): number {
  const today = getRelativeDateKey(0);
  return state.focusHistory
    .filter((f) => f.mode === 'focus' && f.date === today)
    .reduce((sum, item) => sum + item.durationMinutes, 0);
}

export function getWeeklyFocusMinutes(state: AppState): number {
  const validDates = new Set([-6, -5, -4, -3, -2, -1, 0].map(getRelativeDateKey));
  return state.focusHistory
    .filter((f) => f.mode === 'focus' && validDates.has(f.date))
    .reduce((sum, item) => sum + item.durationMinutes, 0);
}

export function getTotalFocusMinutes(state: AppState): number {
  return state.focusHistory
    .filter((f) => f.mode === 'focus')
    .reduce((sum, item) => sum + item.durationMinutes, 0);
}

export function getDailySeries(state: AppState, daysCount = 7) {
  const result: Array<{
    date: string;
    label: string;
    shortDay: string;
    minutes: number;
    hours: number;
    sessions: number;
  }> = [];

  for (let i = -(daysCount - 1); i <= 0; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const key = formatDateKey(d);
    const matches = state.focusHistory.filter((f) => f.mode === 'focus' && f.date === key);
    const minutes = matches.reduce((sum, item) => sum + item.durationMinutes, 0);
    result.push({
      date: key,
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      shortDay: d.toLocaleDateString('en-US', { weekday: 'short' }),
      minutes,
      hours: Number((minutes / 60).toFixed(2)),
      sessions: matches.length,
    });
  }

  return result;
}

export function getSubjectDistribution(state: AppState): Array<{
  subject: Subject;
  minutes: number;
  hours: number;
  percentage: number;
}> {
  const map = new Map<Subject, number>();
  state.focusHistory
    .filter((f) => f.mode === 'focus')
    .forEach((f) => {
      map.set(f.subject, (map.get(f.subject) ?? 0) + f.durationMinutes);
    });

  // Also include completed study planner actual minutes not already counted when focus history is sparse
  const total = Array.from(map.values()).reduce((a, b) => a + b, 0);
  if (total === 0) {
    state.studySessions.forEach((s) => {
      if (s.actualMinutes > 0) {
        map.set(s.subject, (map.get(s.subject) ?? 0) + s.actualMinutes);
      }
    });
  }

  const grandTotal = Array.from(map.values()).reduce((a, b) => a + b, 0);
  if (grandTotal === 0) return [];

  return Array.from(map.entries())
    .map(([subject, minutes]) => ({
      subject,
      minutes,
      hours: Number((minutes / 60).toFixed(1)),
      percentage: Math.round((minutes / grandTotal) * 100),
    }))
    .sort((a, b) => b.minutes - a.minutes);
}

export function getAchievementProgressMap(state: AppState): Record<string, {
  current: number;
  target: number;
  qualified: boolean;
}> {
  const focusSessionsCount = state.focusHistory.filter((f) => f.mode === 'focus').length;
  const streak = calculateOverallStreak(state);
  const completedTasks = state.tasks.filter((t) => t.completed).length;
  const totalFocusMins = getTotalFocusMinutes(state);
  const weeklyFocusMins = getWeeklyFocusMinutes(state);
  const completedPlans = state.studySessions.filter((s) => s.completed).length;

  return {
    'first-focus': {
      current: Math.min(focusSessionsCount, 1),
      target: 1,
      qualified: focusSessionsCount >= 1,
    },
    'five-day-streak': {
      current: Math.min(streak, 5),
      target: 5,
      qualified: streak >= 5,
    },
    'ten-tasks': {
      current: Math.min(completedTasks, 10),
      target: 10,
      qualified: completedTasks >= 10,
    },
    'focus-master': {
      current: Math.min(totalFocusMins, 300),
      target: 300,
      qualified: totalFocusMins >= 300,
    },
    'weekly-goal': {
      current: Math.min(weeklyFocusMins, state.settings.weeklyGoalMinutes),
      target: state.settings.weeklyGoalMinutes,
      qualified: weeklyFocusMins >= state.settings.weeklyGoalMinutes,
    },
    'consistent-planner': {
      current: Math.min(completedPlans, 3),
      target: 3,
      qualified: completedPlans >= 3,
    },
  };
}

export function formatMinutesAsHours(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  if (hrs === 0) return `${rem}m`;
  if (rem === 0) return `${hrs}h`;
  return `${hrs}h ${rem}m`;
}
