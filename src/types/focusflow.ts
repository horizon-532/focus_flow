export type Priority = 'High' | 'Medium' | 'Low';

export type Subject =
  | 'Mathematics'
  | 'Science'
  | 'Physics'
  | 'Computer Science'
  | 'Literature'
  | 'Biology'
  | 'History'
  | 'General';

export const SUBJECTS: Subject[] = [
  'Mathematics',
  'Science',
  'Physics',
  'Computer Science',
  'Literature',
  'Biology',
  'History',
  'General',
];

export const SUBJECT_COLORS: Record<Subject, string> = {
  Mathematics: '#456BFF',
  Science: '#0EA5E9',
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

export type VoiceLanguageMode = 'en-IN' | 'en-US' | 'pa-IN';

export interface VoicePreferences {
  speakResponses: boolean;
  speechRate: number;
  recognitionLang: VoiceLanguageMode;
  selectedVoiceName: string;
}

export interface VoiceTimetableSlot {
  title: string;
  subject: Subject;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  durationMinutes: number;
  isBreak?: boolean;
  isDifficult?: boolean;
}

export interface VoicePendingAction {
  type: 'save_schedule' | 'delete_task' | 'delete_session';
  subject?: Subject;
  date?: string;
  slots?: VoiceTimetableSlot[];
  hasExistingOnDate?: boolean;
  existingCountOnDate?: number;
  taskId?: string;
  taskTitle?: string;
  sessionId?: string;
  sessionTitle?: string;
}

export interface VoiceMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string; // ISO
  recognizedVia?: 'voice' | 'text';
  language?: 'en' | 'punglish';
  schedulePreview?: VoiceTimetableSlot[];
  pendingAction?: VoicePendingAction;
  actionStatus?: 'pending' | 'confirmed' | 'cancelled' | 'appended' | 'replaced';
  taskPreviewIds?: string[];
  routeLink?: { path: string; label: string };
}

export interface PendingFocusLaunch {
  mode: TimerMode;
  durationMinutes: number;
  subject: Subject;
  taskTitle?: string;
  autoStart: boolean;
  token: number;
}

export interface PlannerWizardState {
  active: boolean;
  subject?: Subject;
  chapterCount?: number;
  availableMinutes?: number;
  difficultChapters?: number[];
  difficultAsked?: boolean;
  targetDate: string;
  awaitingField?: 'subject' | 'chapters_or_time' | 'chapters' | 'time' | 'difficult';
  language: 'en' | 'punglish';
}

export interface UserSettings {
  studentName: string;
  email: string;
  theme: 'light' | 'dark';
  dailyGoalMinutes: number;
  weeklyGoalMinutes: number;
  timer: TimerPreferences;
  signedIn: boolean;
  voice?: VoicePreferences;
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
  voiceHistory?: VoiceMessage[];
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone?: 'default' | 'success' | 'achievement';
}
