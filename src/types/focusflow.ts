export type Priority = 'High' | 'Medium' | 'Low';

export type Subject =
  | 'Mathematics'
  | 'Physics'
  | 'Computer Science'
  | 'Literature'
  | 'Biology'
  | 'History'
  | 'General';

export const SUBJECTS: Subject[] = [
  'Mathematics',
  'Physics',
  'Computer Science',
  'Literature',
  'Biology',
  'History',
  'General',
];

export const SUBJECT_COLORS: Record<Subject, string> = {
  Mathematics: '#456BFF',
  Physics: '#38BDF8',
  'Computer Science': '#7C3AED',
  Literature: '#EC4899',
  Biology: '#10B981',
  History: '#F59E0B',
  General: '#64748B',
};

export interface TaskItem {
  id: string;
  title: string;
  subject: Subject;
  priority: Priority;
  deadline: string; // YYYY-MM-DD
  estimatedMinutes: number;
  completed: boolean;
  completedAt?: string;
  notes?: string;
  createdAt: string;
}

export interface StudySession {
  id: string;
  title: string;
  subject: Subject;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  plannedMinutes: number;
  actualMinutes: number;
  completed: boolean;
}

export interface HabitItem {
  id: string;
  title: string;
  subject: Subject;
  targetMinutes: number;
  completedDates: string[]; // YYYY-MM-DD[]
  createdAt: string;
}

export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export interface FocusSessionRecord {
  id: string;
  mode: TimerMode;
  subject: Subject;
  durationMinutes: number;
  completedAt: string; // ISO
  date: string; // YYYY-MM-DD
  taskTitle?: string;
}

export interface TimerPreferences {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  soundEnabled: boolean;
  autoStartBreaks: boolean;
}

export interface UserSettings {
  studentName: string;
  email: string;
  theme: 'light' | 'dark';
  dailyGoalMinutes: number;
  weeklyGoalMinutes: number;
  timer: TimerPreferences;
  signedIn: boolean;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  requirementLabel: string;
  iconKey: 'flame' | 'target' | 'check' | 'clock' | 'trophy' | 'calendar' | 'sparkles';
  accentColor: string;
}

export interface UnlockedAchievement {
  id: string;
  unlockedAt: string;
}

export interface AppState {
  tasks: TaskItem[];
  studySessions: StudySession[];
  habits: HabitItem[];
  focusHistory: FocusSessionRecord[];
  settings: UserSettings;
  unlockedAchievements: UnlockedAchievement[];
  hasInitializedSampleData: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone?: 'default' | 'success' | 'achievement';
}
