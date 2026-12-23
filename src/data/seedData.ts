import type {
  AchievementDefinition,
  AppState,
  FocusSessionRecord,
  HabitItem,
  StudySession,
  TaskItem,
  UserSettings,
} from '../types/focusflow';

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getRelativeDateKey(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return formatDateKey(d);
}

export function getMinutesBetweenTimes(start: string, end: string): number {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  const diff = eh * 60 + em - (sh * 60 + sm);
  return Math.max(diff, 15);
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first-focus',
    title: 'First Focus Session',
    description: 'Complete your first timed Pomodoro focus session in the Focus Room.',
    requirementLabel: '1 focus session',
    iconKey: 'clock',
    accentColor: '#456BFF',
  },
  {
    id: 'five-day-streak',
    title: '5-Day Study Streak',
    description: 'Maintain active study sessions or daily habits across 5 consecutive days.',
    requirementLabel: '5-day streak',
    iconKey: 'flame',
    accentColor: '#F59E0B',
  },
  {
    id: 'ten-tasks',
    title: '10 Tasks Completed',
    description: 'Finish 10 tasks from your academic backlog and keep momentum steady.',
    requirementLabel: '10 completed tasks',
    iconKey: 'check',
    accentColor: '#10B981',
  },
  {
    id: 'focus-master',
    title: 'Focus Master',
    description: 'Log 5 or more hours of dedicated deep-focus study time.',
    requirementLabel: '300 focus minutes',
    iconKey: 'trophy',
    accentColor: '#7C3AED',
  },
  {
    id: 'weekly-goal',
    title: 'Weekly Goal Achieved',
    description: 'Reach 100% of your weekly study target minutes.',
    requirementLabel: '100% weekly goal',
    iconKey: 'target',
    accentColor: '#38BDF8',
  },
  {
    id: 'consistent-planner',
    title: 'Structured Planner',
    description: 'Complete 3 scheduled study blocks inside your Study Planner.',
    requirementLabel: '3 completed blocks',
    iconKey: 'calendar',
    accentColor: '#EC4899',
  },
];

export const DEFAULT_SETTINGS: UserSettings = {
  studentName: 'Maya Patel',
  email: 'maya.patel@university.edu',
  theme: 'light',
  dailyGoalMinutes: 180,
  weeklyGoalMinutes: 900,
  timer: {
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    soundEnabled: true,
    autoStartBreaks: false,
  },
  signedIn: true,
  voice: {
    speakResponses: true,
    speechRate: 0.94,
    recognitionLang: 'en-IN',
    selectedVoiceName: '',
  },
};

export function createSampleTasks(): TaskItem[] {
  const today = getRelativeDateKey(0);
  const tomorrow = getRelativeDateKey(1);
  const inTwoDays = getRelativeDateKey(2);
  const inFourDays = getRelativeDateKey(4);
  const yesterday = getRelativeDateKey(-1);
  const twoDaysAgo = getRelativeDateKey(-2);

  return [
    {
      id: 'task-1',
      title: 'Solve Calculus Problem Set 7 (Integration by Parts)',
      subject: 'Mathematics',
      priority: 'High',
      deadline: today,
      estimatedMinutes: 60,
      completed: false,
      notes: 'Focus on problems 12 through 18 for tomorrow morning tutorial.',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'task-2',
      title: 'Summarize Electromagnetic Waves Lecture Notes',
      subject: 'Physics',
      priority: 'High',
      deadline: today,
      estimatedMinutes: 45,
      completed: true,
      completedAt: new Date().toISOString(),
      notes: 'Highlight Maxwell equations and boundary conditions.',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'task-3',
      title: 'Implement Binary Search Tree Traversal Lab',
      subject: 'Computer Science',
      priority: 'Medium',
      deadline: tomorrow,
      estimatedMinutes: 90,
      completed: false,
      notes: 'Write iterative inorder and level-order traversal tests.',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'task-4',
      title: 'Outline Comparative Essay on Modernist Poetry',
      subject: 'Literature',
      priority: 'Medium',
      deadline: inTwoDays,
      estimatedMinutes: 50,
      completed: false,
      notes: 'Compare imagery structure across T.S. Eliot and Elizabeth Bishop.',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'task-5',
      title: 'Review Cellular Respiration Diagrams',
      subject: 'Biology',
      priority: 'Low',
      deadline: inFourDays,
      estimatedMinutes: 30,
      completed: true,
      completedAt: new Date().toISOString(),
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
      id: 'task-6',
      title: 'Read Chapter 4: Post-War European Reconstruction',
      subject: 'History',
      priority: 'Low',
      deadline: yesterday,
      estimatedMinutes: 40,
      completed: true,
      completedAt: new Date(Date.now() - 86400000).toISOString(),
      createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    },
    {
      id: 'task-7',
      title: 'Complete Linear Algebra Matrix Quiz Prep',
      subject: 'Mathematics',
      priority: 'High',
      deadline: twoDaysAgo,
      estimatedMinutes: 55,
      completed: true,
      completedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
    {
      id: 'task-8',
      title: 'Draft Physics Lab Error Analysis Table',
      subject: 'Physics',
      priority: 'Medium',
      deadline: twoDaysAgo,
      estimatedMinutes: 35,
      completed: true,
      completedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
    {
      id: 'task-9',
      title: 'Refactor Database Normalization Worksheet',
      subject: 'Computer Science',
      priority: 'Medium',
      deadline: getRelativeDateKey(-3),
      estimatedMinutes: 40,
      completed: true,
      completedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    },
    {
      id: 'task-10',
      title: 'Prepare Seminar Slides & Speaker Notes',
      subject: 'General',
      priority: 'High',
      deadline: today,
      estimatedMinutes: 45,
      completed: false,
      notes: 'Practice timing for the live FocusFlow projector demo.',
      createdAt: new Date().toISOString(),
    },
  ];
}

export function createSampleStudySessions(): StudySession[] {
  const today = getRelativeDateKey(0);
  const tomorrow = getRelativeDateKey(1);
  const inTwoDays = getRelativeDateKey(2);
  const yesterday = getRelativeDateKey(-1);

  return [
    {
      id: 'plan-1',
      title: 'Calculus Practice & Past Papers',
      subject: 'Mathematics',
      date: today,
      startTime: '09:00',
      endTime: '10:30',
      plannedMinutes: 90,
      actualMinutes: 75,
      completed: true,
    },
    {
      id: 'plan-2',
      title: 'Electromagnetism Active Recall',
      subject: 'Physics',
      date: today,
      startTime: '14:00',
      endTime: '15:00',
      plannedMinutes: 60,
      actualMinutes: 50,
      completed: true,
    },
    {
      id: 'plan-3',
      title: 'Algorithms Lab Implementation',
      subject: 'Computer Science',
      date: today,
      startTime: '16:30',
      endTime: '18:00',
      plannedMinutes: 90,
      actualMinutes: 25,
      completed: false,
    },
    {
      id: 'plan-4',
      title: 'Modernist Poetry Essay Draft',
      subject: 'Literature',
      date: tomorrow,
      startTime: '10:00',
      endTime: '11:30',
      plannedMinutes: 90,
      actualMinutes: 0,
      completed: false,
    },
    {
      id: 'plan-5',
      title: 'Cellular Biology Flashcards',
      subject: 'Biology',
      date: tomorrow,
      startTime: '15:00',
      endTime: '16:00',
      plannedMinutes: 60,
      actualMinutes: 0,
      completed: false,
    },
    {
      id: 'plan-6',
      title: 'European History Primary Sources',
      subject: 'History',
      date: inTwoDays,
      startTime: '11:00',
      endTime: '12:00',
      plannedMinutes: 60,
      actualMinutes: 0,
      completed: false,
    },
    {
      id: 'plan-7',
      title: 'Linear Algebra Eigenvalues Review',
      subject: 'Mathematics',
      date: yesterday,
      startTime: '13:00',
      endTime: '14:30',
      plannedMinutes: 90,
      actualMinutes: 90,
      completed: true,
    },
  ];
}

export function createSampleHabits(): HabitItem[] {
  const days = [-6, -5, -4, -3, -2, -1, 0].map(getRelativeDateKey);
  return [
    {
      id: 'habit-1',
      title: 'Mathematics Practice',
      subject: 'Mathematics',
      targetMinutes: 45,
      completedDates: [days[0], days[1], days[2], days[3], days[4], days[5], days[6]],
      createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
    },
    {
      id: 'habit-2',
      title: 'Daily Reading',
      subject: 'Literature',
      targetMinutes: 30,
      completedDates: [days[0], days[2], days[3], days[4], days[5], days[6]],
      createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
    },
    {
      id: 'habit-3',
      title: 'Active Recall Revision',
      subject: 'Physics',
      targetMinutes: 25,
      completedDates: [days[1], days[2], days[3], days[4], days[5]],
      createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    },
    {
      id: 'habit-4',
      title: 'Homework & Assignments',
      subject: 'General',
      targetMinutes: 60,
      completedDates: [days[0], days[1], days[3], days[4], days[5], days[6]],
      createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    },
    {
      id: 'habit-5',
      title: 'Evening Self Study',
      subject: 'Computer Science',
      targetMinutes: 40,
      completedDates: [days[1], days[2], days[4], days[5]],
      createdAt: new Date(Date.now() - 86400000 * 8).toISOString(),
    },
  ];
}

export function createSampleFocusHistory(): FocusSessionRecord[] {
  const specs: Array<{ offset: number; subject: FocusSessionRecord['subject']; minutes: number; taskTitle: string }> = [
    { offset: -6, subject: 'Mathematics', minutes: 50, taskTitle: 'Differential Equations' },
    { offset: -6, subject: 'History', minutes: 25, taskTitle: 'Lecture Notes Review' },
    { offset: -5, subject: 'Computer Science', minutes: 50, taskTitle: 'Data Structures Lab' },
    { offset: -5, subject: 'Literature', minutes: 25, taskTitle: 'Poetry Annotation' },
    { offset: -4, subject: 'Physics', minutes: 50, taskTitle: 'Optics Problem Set' },
    { offset: -4, subject: 'Mathematics', minutes: 50, taskTitle: 'Vector Calculus' },
    { offset: -3, subject: 'Biology', minutes: 50, taskTitle: 'Cell Metabolism Cards' },
    { offset: -3, subject: 'Computer Science', minutes: 25, taskTitle: 'SQL Query Practice' },
    { offset: -2, subject: 'Mathematics', minutes: 50, taskTitle: 'Linear Algebra Quiz Prep' },
    { offset: -2, subject: 'Physics', minutes: 35, taskTitle: 'Error Analysis Table' },
    { offset: -1, subject: 'Computer Science', minutes: 50, taskTitle: 'Tree Traversal Design' },
    { offset: -1, subject: 'Literature', minutes: 40, taskTitle: 'Essay Thesis Brainstorm' },
    { offset: -1, subject: 'Mathematics', minutes: 25, taskTitle: 'Past Exam Warmup' },
    { offset: 0, subject: 'Mathematics', minutes: 50, taskTitle: 'Calculus Problem Set 7' },
    { offset: 0, subject: 'Physics', minutes: 25, taskTitle: 'Electromagnetic Waves' },
    { offset: 0, subject: 'General', minutes: 25, taskTitle: 'Seminar Preparation' },
  ];

  return specs.map((item, idx) => {
    const d = new Date();
    d.setDate(d.getDate() + item.offset);
    d.setHours(9 + (idx % 6), (idx * 17) % 60, 0, 0);
    return {
      id: `focus-seed-${idx + 1}`,
      mode: 'focus',
      subject: item.subject,
      durationMinutes: item.minutes,
      completedAt: d.toISOString(),
      date: formatDateKey(d),
      taskTitle: item.taskTitle,
    };
  });
}

export function createSampleState(existingSettings?: Partial<UserSettings>): AppState {
  return {
    tasks: createSampleTasks(),
    studySessions: createSampleStudySessions(),
    habits: createSampleHabits(),
    focusHistory: createSampleFocusHistory(),
    settings: {
      ...DEFAULT_SETTINGS,
      ...existingSettings,
      timer: {
        ...DEFAULT_SETTINGS.timer,
        ...(existingSettings?.timer ?? {}),
      },
    },
    unlockedAchievements: [
      { id: 'first-focus', unlockedAt: new Date(Date.now() - 86400000 * 6).toISOString() },
      { id: 'five-day-streak', unlockedAt: new Date(Date.now() - 86400000 * 2).toISOString() },
      { id: 'focus-master', unlockedAt: new Date(Date.now() - 86400000).toISOString() },
      { id: 'consistent-planner', unlockedAt: new Date().toISOString() },
    ],
    hasInitializedSampleData: true,
  };
}

export function createEmptyState(existingSettings?: Partial<UserSettings>): AppState {
  return {
    tasks: [],
    studySessions: [],
    habits: [],
    focusHistory: [],
    settings: {
      ...DEFAULT_SETTINGS,
      ...existingSettings,
      timer: {
        ...DEFAULT_SETTINGS.timer,
        ...(existingSettings?.timer ?? {}),
      },
    },
    unlockedAchievements: [],
    hasInitializedSampleData: true,
  };
}
