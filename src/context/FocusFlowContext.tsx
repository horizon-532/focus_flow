import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ACHIEVEMENTS,
  DEFAULT_SETTINGS,
  createEmptyState,
  createSampleState,
  getMinutesBetweenTimes,
  getRelativeDateKey,
} from '../data/seedData';
import type {
  AppState,
  FocusSessionRecord,
  HabitItem,
  PendingFocusLaunch,
  StudySession,
  Subject,
  TaskItem,
  TimerMode,
  ToastMessage,
  UserSettings,
  VoiceMessage,
  VoicePreferences,
  VoiceTimetableSlot,
} from '../types/focusflow';
import { getAchievementProgressMap } from '../utils/metrics';

const STORAGE_KEY = 'focusflow_state_v1';

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createSampleState();
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      studySessions: Array.isArray(parsed.studySessions) ? parsed.studySessions : [],
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
      focusHistory: Array.isArray(parsed.focusHistory) ? parsed.focusHistory : [],
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
        timer: {
          ...DEFAULT_SETTINGS.timer,
          ...(parsed.settings?.timer ?? {}),
        },
        voice: {
          ...DEFAULT_SETTINGS.voice!,
          ...(parsed.settings?.voice ?? {}),
        },
      },
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
      hasInitializedSampleData: true,
      voiceHistory: Array.isArray(parsed.voiceHistory) ? parsed.voiceHistory.slice(-60) : [],
    };
  } catch {
    return createSampleState();
  }
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

interface FocusFlowContextValue {
  state: AppState;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;

  // Theme & Settings
  toggleTheme: () => void;
  updateSettings: (partial: Partial<UserSettings>) => void;
  updateTimerSettings: (partial: Partial<UserSettings['timer']>) => void;
  signInLocal: (name: string, email: string) => void;
  signOutLocal: () => void;

  // Tasks
  addTask: (input: Omit<TaskItem, 'id' | 'createdAt' | 'completed' | 'completedAt'>) => void;
  updateTask: (id: string, partial: Partial<TaskItem>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;

  // Study Planner
  addStudySession: (input: Omit<StudySession, 'id' | 'plannedMinutes' | 'completed'>) => void;
  updateStudySession: (id: string, partial: Partial<StudySession>) => void;
  deleteStudySession: (id: string) => void;
  toggleStudySessionComplete: (id: string) => void;

  // Habits
  addHabit: (input: { title: string; subject: Subject; targetMinutes: number }) => void;
  deleteHabit: (id: string) => void;
  toggleHabitDate: (id: string, dateKey: string) => void;

  // Focus Room
  logFocusSession: (input: {
    mode: TimerMode;
    subject: Subject;
    durationMinutes: number;
    taskTitle?: string;
  }) => void;
  deleteFocusRecord: (id: string) => void;

  // Data Management
  resetToSampleData: () => void;
  clearAllData: () => void;

  // Voice AI Assistant
  voiceOpen: boolean;
  setVoiceOpen: (open: boolean) => void;
  updateVoicePreferences: (partial: Partial<VoicePreferences>) => void;
  appendVoiceMessage: (msg: VoiceMessage) => void;
  updateVoiceMessage: (id: string, partial: Partial<VoiceMessage>) => void;
  clearVoiceHistory: () => void;
  saveStudySessionsBatch: (slots: VoiceTimetableSlot[], options?: { replaceDate?: string }) => number;
  pendingFocusLaunch: PendingFocusLaunch | null;
  launchFocusTimer: (params: {
    mode: TimerMode;
    durationMinutes: number;
    subject: Subject;
    taskTitle?: string;
  }) => void;
  clearPendingFocusLaunch: () => void;
}

const FocusFlowContext = createContext<FocusFlowContextValue | null>(null);

export const FocusFlowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [pendingFocusLaunch, setPendingFocusLaunch] = useState<PendingFocusLaunch | null>(null);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = makeId('toast');
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [state]);

  // Apply Tailwind dark mode class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  // Evaluate and unlock new achievements whenever activity changes
  useEffect(() => {
    const progress = getAchievementProgressMap(state);
    const unlockedIds = new Set(state.unlockedAchievements.map((u) => u.id));
    const newlyUnlocked = ACHIEVEMENTS.filter(
      (def) => progress[def.id]?.qualified && !unlockedIds.has(def.id)
    );

    if (newlyUnlocked.length > 0) {
      const now = new Date().toISOString();
      setState((prev) => {
        const existingIds = new Set(prev.unlockedAchievements.map((u) => u.id));
        const additions = newlyUnlocked
          .filter((d) => !existingIds.has(d.id))
          .map((d) => ({ id: d.id, unlockedAt: now }));
        if (additions.length === 0) return prev;
        return {
          ...prev,
          unlockedAchievements: [...prev.unlockedAchievements, ...additions],
        };
      });

      newlyUnlocked.forEach((def) => {
        pushToast({
          title: `Achievement unlocked: ${def.title}`,
          description: def.description,
          tone: 'achievement',
        });
      });
    }
  }, [
    state.tasks,
    state.focusHistory,
    state.habits,
    state.studySessions,
    state.settings.weeklyGoalMinutes,
    state.unlockedAchievements,
    pushToast,
  ]);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'light' ? 'dark' : 'light',
      },
    }));
  }, []);

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  }, []);

  const updateTimerSettings = useCallback((partial: Partial<UserSettings['timer']>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        timer: { ...prev.settings.timer, ...partial },
      },
    }));
  }, []);

  const signInLocal = useCallback(
    (name: string, email: string) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          studentName: name.trim() || prev.settings.studentName,
          email: email.trim() || prev.settings.email,
          signedIn: true,
        },
      }));
      pushToast({
        title: `Welcome back, ${name.trim() || 'Student'}`,
        description: 'Your study workspace is saved locally in this browser.',
        tone: 'success',
      });
    },
    [pushToast]
  );

  const signOutLocal = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, signedIn: false },
    }));
  }, []);

  // Tasks CRUD
  const addTask = useCallback(
    (input: Omit<TaskItem, 'id' | 'createdAt' | 'completed' | 'completedAt'>) => {
      const task: TaskItem = {
        ...input,
        id: makeId('task'),
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }));
      pushToast({ title: 'Task added', description: task.title, tone: 'success' });
    },
    [pushToast]
  );

  const updateTask = useCallback((id: string, partial: Partial<TaskItem>) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...partial } : t)),
    }));
  }, []);

  const deleteTask = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
      pushToast({ title: 'Task removed' });
    },
    [pushToast]
  );

  const toggleTaskComplete = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.tasks.find((t) => t.id === id);
        if (!target) return prev;
        const nextCompleted = !target.completed;
        if (nextCompleted) {
          pushToast({
            title: 'Task completed',
            description: target.title,
            tone: 'success',
          });
        }
        return {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  completed: nextCompleted,
                  completedAt: nextCompleted ? new Date().toISOString() : undefined,
                }
              : t
          ),
        };
      });
    },
    [pushToast]
  );

  // Study Planner CRUD
  const addStudySession = useCallback(
    (input: Omit<StudySession, 'id' | 'plannedMinutes' | 'completed'>) => {
      const plannedMinutes = getMinutesBetweenTimes(input.startTime, input.endTime);
      const session: StudySession = {
        ...input,
        id: makeId('plan'),
        plannedMinutes,
        completed: input.actualMinutes >= plannedMinutes,
      };
      setState((prev) => ({
        ...prev,
        studySessions: [...prev.studySessions, session].sort((a, b) =>
          `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)
        ),
      }));
      pushToast({ title: 'Study block scheduled', description: session.title, tone: 'success' });
    },
    [pushToast]
  );

  const updateStudySession = useCallback((id: string, partial: Partial<StudySession>) => {
    setState((prev) => ({
      ...prev,
      studySessions: prev.studySessions.map((s) => {
        if (s.id !== id) return s;
        const nextStart = partial.startTime ?? s.startTime;
        const nextEnd = partial.endTime ?? s.endTime;
        const plannedMinutes =
          partial.startTime || partial.endTime
            ? getMinutesBetweenTimes(nextStart, nextEnd)
            : s.plannedMinutes;
        return { ...s, ...partial, plannedMinutes };
      }),
    }));
  }, []);

  const deleteStudySession = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        studySessions: prev.studySessions.filter((s) => s.id !== id),
      }));
      pushToast({ title: 'Study session deleted' });
    },
    [pushToast]
  );

  const toggleStudySessionComplete = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      studySessions: prev.studySessions.map((s) => {
        if (s.id !== id) return s;
        const nextCompleted = !s.completed;
        return {
          ...s,
          completed: nextCompleted,
          actualMinutes: nextCompleted && s.actualMinutes === 0 ? s.plannedMinutes : s.actualMinutes,
        };
      }),
    }));
  }, []);

  // Habits CRUD
  const addHabit = useCallback(
    (input: { title: string; subject: Subject; targetMinutes: number }) => {
      const habit: HabitItem = {
        id: makeId('habit'),
        title: input.title,
        subject: input.subject,
        targetMinutes: input.targetMinutes,
        completedDates: [],
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, habits: [...prev.habits, habit] }));
      pushToast({ title: 'Habit created', description: habit.title, tone: 'success' });
    },
    [pushToast]
  );

  const deleteHabit = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, habits: prev.habits.filter((h) => h.id !== id) }));
      pushToast({ title: 'Habit removed' });
    },
    [pushToast]
  );

  const toggleHabitDate = useCallback((id: string, dateKey: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== id) return h;
        const exists = h.completedDates.includes(dateKey);
        return {
          ...h,
          completedDates: exists
            ? h.completedDates.filter((d) => d !== dateKey)
            : [...h.completedDates, dateKey].sort(),
        };
      }),
    }));
  }, []);

  // Focus History
  const logFocusSession = useCallback(
    (input: { mode: TimerMode; subject: Subject; durationMinutes: number; taskTitle?: string }) => {
      const record: FocusSessionRecord = {
        id: makeId('focus'),
        mode: input.mode,
        subject: input.subject,
        durationMinutes: input.durationMinutes,
        completedAt: new Date().toISOString(),
        date: getRelativeDateKey(0),
        taskTitle: input.taskTitle,
      };
      setState((prev) => ({ ...prev, focusHistory: [record, ...prev.focusHistory] }));
      pushToast({
        title: input.mode === 'focus' ? 'Focus session logged' : 'Break completed',
        description: `${input.durationMinutes} min · ${input.subject}`,
        tone: 'success',
      });
    },
    [pushToast]
  );

  const deleteFocusRecord = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      focusHistory: prev.focusHistory.filter((f) => f.id !== id),
    }));
  }, []);

  const resetToSampleData = useCallback(() => {
    setState((prev) => createSampleState(prev.settings));
    pushToast({
      title: 'Sample demonstration data restored',
      description: 'Realistic tasks, sessions, and habits are loaded.',
      tone: 'success',
    });
  }, [pushToast]);

  const clearAllData = useCallback(() => {
    setState((prev) => createEmptyState(prev.settings));
    pushToast({
      title: 'Workspace cleared',
      description: 'All tasks, sessions, habits, and history have been reset.',
    });
  }, [pushToast]);

  // Voice AI Assistant methods
  const updateVoicePreferences = useCallback((partial: Partial<VoicePreferences>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        voice: {
          ...DEFAULT_SETTINGS.voice!,
          ...(prev.settings.voice ?? {}),
          ...partial,
        },
      },
    }));
  }, []);

  const appendVoiceMessage = useCallback((msg: VoiceMessage) => {
    setState((prev) => ({
      ...prev,
      voiceHistory: [...(prev.voiceHistory ?? []).slice(-59), msg],
    }));
  }, []);

  const updateVoiceMessage = useCallback((id: string, partial: Partial<VoiceMessage>) => {
    setState((prev) => ({
      ...prev,
      voiceHistory: (prev.voiceHistory ?? []).map((m) => (m.id === id ? { ...m, ...partial } : m)),
    }));
  }, []);

  const clearVoiceHistory = useCallback(() => {
    setState((prev) => ({ ...prev, voiceHistory: [] }));
  }, []);

  const saveStudySessionsBatch = useCallback(
    (slots: VoiceTimetableSlot[], options?: { replaceDate?: string }): number => {
      const studySlots = slots.filter((s) => !s.isBreak);
      if (studySlots.length === 0) return 0;

      const created: StudySession[] = studySlots.map((slot) => ({
        id: makeId('plan'),
        title: slot.title,
        subject: slot.subject,
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
        plannedMinutes: getMinutesBetweenTimes(slot.startTime, slot.endTime),
        actualMinutes: 0,
        completed: false,
      }));

      setState((prev) => {
        const base = options?.replaceDate
          ? prev.studySessions.filter((s) => s.date !== options.replaceDate)
          : prev.studySessions;
        return {
          ...prev,
          studySessions: [...base, ...created].sort((a, b) =>
            `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)
          ),
        };
      });

      pushToast({
        title: options?.replaceDate ? 'Study schedule replaced' : 'Study schedule saved',
        description: `${created.length} revision blocks added to your Study Planner.`,
        tone: 'success',
      });
      return created.length;
    },
    [pushToast]
  );

  const launchFocusTimer = useCallback(
    (params: { mode: TimerMode; durationMinutes: number; subject: Subject; taskTitle?: string }) => {
      setPendingFocusLaunch({
        ...params,
        autoStart: true,
        token: Date.now(),
      });
    },
    []
  );

  const clearPendingFocusLaunch = useCallback(() => {
    setPendingFocusLaunch(null);
  }, []);

  const value = useMemo<FocusFlowContextValue>(
    () => ({
      state,
      toasts,
      dismissToast,
      pushToast,
      toggleTheme,
      updateSettings,
      updateTimerSettings,
      signInLocal,
      signOutLocal,
      addTask,
      updateTask,
      deleteTask,
      toggleTaskComplete,
      addStudySession,
      updateStudySession,
      deleteStudySession,
      toggleStudySessionComplete,
      addHabit,
      deleteHabit,
      toggleHabitDate,
      logFocusSession,
      deleteFocusRecord,
      resetToSampleData,
      clearAllData,
      voiceOpen,
      setVoiceOpen,
      updateVoicePreferences,
      appendVoiceMessage,
      updateVoiceMessage,
      clearVoiceHistory,
      saveStudySessionsBatch,
      pendingFocusLaunch,
      launchFocusTimer,
      clearPendingFocusLaunch,
    }),
    [
      state,
      toasts,
      dismissToast,
      pushToast,
      toggleTheme,
      updateSettings,
      updateTimerSettings,
      signInLocal,
      signOutLocal,
      addTask,
      updateTask,
      deleteTask,
      toggleTaskComplete,
      addStudySession,
      updateStudySession,
      deleteStudySession,
      toggleStudySessionComplete,
      addHabit,
      deleteHabit,
      toggleHabitDate,
      logFocusSession,
      deleteFocusRecord,
      resetToSampleData,
      clearAllData,
      voiceOpen,
      updateVoicePreferences,
      appendVoiceMessage,
      updateVoiceMessage,
      clearVoiceHistory,
      saveStudySessionsBatch,
      pendingFocusLaunch,
      launchFocusTimer,
      clearPendingFocusLaunch,
    ]
  );

  return <FocusFlowContext.Provider value={value}>{children}</FocusFlowContext.Provider>;
};

export function useFocusFlow(): FocusFlowContextValue {
  const ctx = useContext(FocusFlowContext);
  if (!ctx) throw new Error('useFocusFlow must be used inside FocusFlowProvider');
  return ctx;
}
