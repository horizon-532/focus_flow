import { formatDateKey, getRelativeDateKey } from '../data/seedData';
import type {
  AppState,
  PlannerWizardState,
  Priority,
  Subject,
  TimerMode,
  VoiceMessage,
  VoicePendingAction,
  VoiceTimetableSlot,
} from '../types/focusflow';
import {
  calculateOverallStreak,
  formatMinutesAsHours,
  getTodayFocusMinutes,
  getWeeklyFocusMinutes,
} from './metrics';

// -----------------------------------------------------------------------------
// Bilingual (English + Punglish) helpers
// -----------------------------------------------------------------------------

const PUNGLISH_MARKERS = [
  'ajj',
  'aaj',
  'kal',
  'mera',
  'meri',
  'mere',
  'tera',
  'teri',
  'tere',
  'banade',
  'bana de',
  'banao',
  'bana',
  'da ',
  ' di ',
  ' de ',
  ' hai',
  ' ne',
  'kinne',
  'kinna',
  'ghante',
  'ghanta',
  'shuru',
  'kar de',
  'karde',
  'karo',
  'karna',
  'karne',
  'dasso',
  'daso',
  'dikhao',
  'vekhao',
  'kholo',
  'khol',
  'mukaya',
  'muk gaya',
  'ho gaya',
  'theek',
  'haan',
  'hanji',
  'nahi',
  'naa',
  'bilkul',
  'vi ',
  'kol',
  'pehlan',
  'pehle',
  'baad',
  'vich',
  'padhna',
  'padheya',
  'padh',
  'sab ',
  'saare',
  'save kar',
  'devan',
  'chahida',
  'sunao',
];

export function detectLanguage(text: string): 'en' | 'punglish' {
  const normalized = ` ${text.toLowerCase()} `;
  let hits = 0;
  for (const marker of PUNGLISH_MARKERS) {
    if (normalized.includes(marker)) hits += 1;
  }
  return hits >= 1 ? 'punglish' : 'en';
}

const NUMBER_WORDS: Record<string, number> = {
  zero: 0,
  one: 1,
  ek: 1,
  ikk: 1,
  two: 2,
  do: 2,
  three: 3,
  tinn: 3,
  teen: 3,
  four: 4,
  chaar: 4,
  char: 4,
  five: 5,
  panj: 5,
  paanch: 5,
  six: 6,
  chhe: 6,
  che: 6,
  seven: 7,
  satt: 7,
  saat: 7,
  eight: 8,
  atth: 8,
  aath: 8,
  nine: 9,
  nau: 9,
  ten: 10,
  das: 10,
  eleven: 11,
  twelve: 12,
  fifteen: 15,
  twenty: 20,
  'twenty-five': 25,
  'twenty five': 25,
  thirty: 30,
  forty: 40,
  'forty-five': 45,
  'forty five': 45,
  fifty: 50,
  sixty: 60,
  ninety: 90,
};

function normalizeNumberWords(input: string): string {
  let out = input.toLowerCase();
  const keys = Object.keys(NUMBER_WORDS).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    const regex = new RegExp(`\\b${key}\\b`, 'gi');
    out = out.replace(regex, String(NUMBER_WORDS[key]));
  }
  return out;
}

const ORDINAL_MAP: Record<string, number> = {
  first: 1,
  pehla: 1,
  pehli: 1,
  '1st': 1,
  second: 2,
  dooja: 2,
  duja: 2,
  doosra: 2,
  '2nd': 2,
  third: 3,
  teeja: 3,
  tija: 3,
  teesra: 3,
  '3rd': 3,
  fourth: 4,
  chautha: 4,
  '4th': 4,
  fifth: 5,
  panjva: 5,
  panchva: 5,
  '5th': 5,
  sixth: 6,
  '6th': 6,
  seventh: 7,
  '7th': 7,
  eighth: 8,
  '8th': 8,
};

export function extractSubject(text: string): Subject | null {
  const t = text.toLowerCase();
  if (/\b(maths?|mathematics|calculus|algebra|geometry|trigonometry)\b/.test(t)) return 'Mathematics';
  if (/\b(science|chemistry|chem|vigyan)\b/.test(t)) return 'Science';
  if (/\b(physics|optics|electromagnetism|mechanics)\b/.test(t)) return 'Physics';
  if (/\b(computer|coding|programming|algorithms?|cs|python|java|sql|data structures?)\b/.test(t))
    return 'Computer Science';
  if (/\b(literature|english|poetry|essay|novel|grammar)\b/.test(t)) return 'Literature';
  if (/\b(biology|bio|botany|zoology|genetics|cells?)\b/.test(t)) return 'Biology';
  if (/\b(history|civics|geography|social studies|sst)\b/.test(t)) return 'History';
  if (/\b(general|seminar|presentation|exam prep)\b/.test(t)) return 'General';
  return null;
}

function extractTargetDate(text: string): string {
  const t = text.toLowerCase();
  if (/\b(tomorrow|kal|next day|tmrw)\b/.test(t)) return getRelativeDateKey(1);
  if (/\b(day after tomorrow|parson|parso)\b/.test(t)) return getRelativeDateKey(2);
  return getRelativeDateKey(0);
}

function extractChapterCount(raw: string): number | undefined {
  const text = normalizeNumberWords(raw);
  const match =
    text.match(/\b(\d{1,2})\s*(?:chapters?|ch\.?|units?|lessons?|topics?|paath)\b/i) ||
    text.match(/(?:chapters?|ch\.?|units?|lessons?)\s*(?:are|ne|hai|:)?\s*(\d{1,2})\b/i);
  if (match) {
    const val = Number(match[1]);
    if (val >= 1 && val <= 20) return val;
  }
  return undefined;
}

function extractAvailableMinutes(raw: string): number | undefined {
  const text = normalizeNumberWords(raw);

  if (/\b(half\s*(?:an\s*)?hour|aadha\s*ghanta|adha\s*ghanta)\b/i.test(text)) return 30;

  const combo = text.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|hr|h|ghante|ghanta)\s*(?:and|te|,)?\s*(\d+)\s*(?:minutes?|mins?|min|m)/i);
  if (combo) {
    return Math.round(Number(combo[1]) * 60 + Number(combo[2]));
  }

  const hoursMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|hr|ghante|ghanta|ghnt)\b/i);
  if (hoursMatch) {
    const val = Number(hoursMatch[1]);
    if (val >= 0.25 && val <= 16) return Math.round(val * 60);
  }

  const minsMatch = text.match(/(\d{1,3})\s*(?:minutes?|mins?|min)\b/i);
  if (minsMatch) {
    const val = Number(minsMatch[1]);
    if (val >= 15 && val <= 720) return val;
  }

  return undefined;
}

function extractDifficultChapters(raw: string, maxChapters: number): number[] {
  const lower = raw.toLowerCase();
  if (/\b(none|no|nothing|koi nahi|nahi|all easy|skip|naa|all same|koi vi nahi)\b/.test(lower)) {
    return [];
  }

  const found = new Set<number>();
  const normalized = normalizeNumberWords(lower);

  for (const [word, num] of Object.entries(ORDINAL_MAP)) {
    if (new RegExp(`\\b${word}\\b`, 'i').test(lower) && num >= 1 && num <= maxChapters) {
      found.add(num);
    }
  }

  const nums = normalized.match(/\b\d{1,2}\b/g);
  if (nums) {
    nums.forEach((n) => {
      const val = Number(n);
      if (val >= 1 && val <= maxChapters) found.add(val);
    });
  }

  return Array.from(found).sort((a, b) => a - b);
}

function formatHHMM(totalMinutesFromMidnight: number): string {
  const wrapped = ((totalMinutesFromMidnight % 1440) + 1440) % 1440;
  const h = String(Math.floor(wrapped / 60)).padStart(2, '0');
  const m = String(wrapped % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function generateRevisionTimetable(params: {
  subject: Subject;
  chapterCount: number;
  availableMinutes: number;
  difficultChapters: number[];
  date: string;
}): VoiceTimetableSlot[] {
  const { subject, chapterCount, availableMinutes, difficultChapters, date } = params;
  const hardSet = new Set(difficultChapters.filter((n) => n >= 1 && n <= chapterCount));

  // Order: difficult chapters first, then remaining chapters in natural order
  const orderedChapters: Array<{ num: number; isDifficult: boolean }> = [];
  for (let i = 1; i <= chapterCount; i++) {
    if (hardSet.has(i)) orderedChapters.push({ num: i, isDifficult: true });
  }
  for (let i = 1; i <= chapterCount; i++) {
    if (!hardSet.has(i)) orderedChapters.push({ num: i, isDifficult: false });
  }

  // Reserve realistic short breaks between study blocks (10 min break after each block, 15 min every 3rd)
  const breakPlan: number[] = [];
  for (let i = 0; i < chapterCount - 1; i++) {
    breakPlan.push((i + 1) % 3 === 0 ? 15 : 10);
  }
  let totalBreakMinutes = breakPlan.reduce((a, b) => a + b, 0);

  // If time budget is tight, shrink breaks so study blocks stay meaningful (>= 15m each)
  const minStudyTotal = chapterCount * 15;
  if (availableMinutes - totalBreakMinutes < minStudyTotal) {
    for (let i = 0; i < breakPlan.length; i++) {
      breakPlan[i] = availableMinutes >= chapterCount * 20 ? 5 : 0;
    }
    totalBreakMinutes = breakPlan.reduce((a, b) => a + b, 0);
  }

  const totalStudyMinutes = Math.max(chapterCount * 15, availableMinutes - totalBreakMinutes);
  const weightSum = orderedChapters.reduce((sum, ch) => sum + (ch.isDifficult ? 1.35 : 1), 0);

  // Allocate minutes proportionally so difficult chapters get extra time
  const studyDurations = orderedChapters.map((ch) =>
    Math.max(15, Math.round((totalStudyMinutes * (ch.isDifficult ? 1.35 : 1)) / weightSum / 5) * 5)
  );

  // Determine smart start time
  const todayKey = formatDateKey(new Date());
  let cursorMinutes: number;
  if (date === todayKey) {
    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();
    cursorMinutes = Math.ceil((currentMins + 10) / 15) * 15;
    if (cursorMinutes > 22 * 60) cursorMinutes = 9 * 60; // Late night fallback for readable schedule
  } else {
    cursorMinutes = 9 * 60; // Start fresh at 09:00 for tomorrow/future exam prep
  }

  const slots: VoiceTimetableSlot[] = [];
  orderedChapters.forEach((ch, idx) => {
    const dur = studyDurations[idx];
    slots.push({
      title: `${subject} Chapter ${ch.num}${ch.isDifficult ? ' (Priority Revision)' : ' Revision'}`,
      subject,
      date,
      startTime: formatHHMM(cursorMinutes),
      endTime: formatHHMM(cursorMinutes + dur),
      durationMinutes: dur,
      isDifficult: ch.isDifficult,
      isBreak: false,
    });
    cursorMinutes += dur;

    const brk = breakPlan[idx] ?? 0;
    if (brk > 0) {
      slots.push({
        title: brk >= 15 ? 'Recharge Break' : 'Short Break',
        subject: 'General',
        date,
        startTime: formatHHMM(cursorMinutes),
        endTime: formatHHMM(cursorMinutes + brk),
        durationMinutes: brk,
        isBreak: true,
      });
      cursorMinutes += brk;
    }
  });

  return slots;
}

// -----------------------------------------------------------------------------
// Engine Input / Output
// -----------------------------------------------------------------------------

export interface VoiceEngineCallbacks {
  addTask: (input: {
    title: string;
    subject: Subject;
    priority: Priority;
    deadline: string;
    estimatedMinutes: number;
    notes?: string;
  }) => void;
  toggleTaskComplete: (id: string) => void;
  toggleHabitDate: (id: string, dateKey: string) => void;
  toggleTheme: () => void;
  updateSettings: (partial: { theme: 'light' | 'dark' }) => void;
  navigate: (path: string) => void;
  launchFocusTimer: (params: {
    mode: TimerMode;
    durationMinutes: number;
    subject: Subject;
    taskTitle?: string;
  }) => void;
  confirmPendingActionFromVoice?: () => boolean;
  cancelPendingActionFromVoice?: () => boolean;
}

export interface VoiceEngineResult {
  replyText: string;
  language: 'en' | 'punglish';
  nextWizard: PlannerWizardState | null;
  schedulePreview?: VoiceTimetableSlot[];
  pendingAction?: VoicePendingAction;
  taskPreviewIds?: string[];
  routeLink?: { path: string; label: string };
}

function finalizePlannerSchedule(
  wizard: PlannerWizardState,
  state: AppState,
  lang: 'en' | 'punglish'
): VoiceEngineResult {
  const subject = wizard.subject ?? 'General';
  const chapterCount = wizard.chapterCount ?? 4;
  const availableMinutes = wizard.availableMinutes ?? 180;
  const difficult = wizard.difficultChapters ?? [];
  const slots = generateRevisionTimetable({
    subject,
    chapterCount,
    availableMinutes,
    difficultChapters: difficult,
    date: wizard.targetDate,
  });

  const existingCount = state.studySessions.filter((s) => s.date === wizard.targetDate).length;
  const hasExisting = existingCount > 0;
  const hoursStr = formatMinutesAsHours(availableMinutes);
  const diffNote =
    difficult.length > 0
      ? lang === 'punglish'
        ? `Main difficult chapters (${difficult.join(', ')}) nu pehlan rakheya hai te extra time ditta hai.`
        : `I placed your difficult chapters (${difficult.join(', ')}) first with extra revision time.`
      : lang === 'punglish'
      ? 'Saare chapters nu balanced time ditta hai te beech vich short breaks vi add kitte ne.'
      : 'Every chapter gets balanced revision time with short breaks built in.';

  const conflictNote = hasExisting
    ? lang === 'punglish'
      ? ` Dhyan rakhna: ${wizard.targetDate} nu pehlan ton ${existingCount} study block(s) ne, so tusi append ya replace choose kar sakde ho.`
      : ` Heads up: you already have ${existingCount} session(s) on ${wizard.targetDate}, so you can choose to add alongside them or replace them.`
    : '';

  const replyText =
    lang === 'punglish'
      ? `Great! ${subject} de ${chapterCount} chapters lai ${hoursStr} da revision plan tyaar hai. ${diffNote} Eh raha tera timetable — review kar lai, save kar devan?${conflictNote}`
      : `Here is your ${hoursStr} ${subject} revision plan for ${chapterCount} chapters. ${diffNote} Take a look below—should I save it to your Study Planner?${conflictNote}`;

  return {
    replyText,
    language: lang,
    nextWizard: null,
    schedulePreview: slots,
    pendingAction: {
      type: 'save_schedule',
      subject,
      date: wizard.targetDate,
      slots,
      hasExistingOnDate: hasExisting,
      existingCountOnDate: existingCount,
    },
    routeLink: { path: '/app/planner', label: 'Open Study Planner' },
  };
}

function advancePlannerWizard(
  rawText: string,
  wizard: PlannerWizardState,
  state: AppState
): VoiceEngineResult {
  const lower = rawText.toLowerCase();
  const lang = detectLanguage(rawText) === 'punglish' ? 'punglish' : wizard.language;

  if (/\b(cancel|stop|nevermind|never mind|chhad|rehne de|band kar|abort)\b/.test(lower)) {
    return {
      replyText:
        lang === 'punglish'
          ? 'Theek hai, revision plan cancel kar ditta. Jad vi dubara banana hove, bass bol dena.'
          : 'No problem, I cancelled the study plan draft. Just ask whenever you want to build a new one.',
      language: lang,
      nextWizard: null,
    };
  }

  const next: PlannerWizardState = { ...wizard, language: lang };

  const subj = extractSubject(rawText);
  if (subj && !next.subject) next.subject = subj;

  const chCount = extractChapterCount(rawText);
  if (chCount) next.chapterCount = chCount;

  const mins = extractAvailableMinutes(rawText);
  if (mins) next.availableMinutes = mins;

  // Handle bare numeric replies depending on which field we just asked for
  if (!chCount && !mins && next.awaitingField) {
    const normalized = normalizeNumberWords(rawText);
    const bareNum = normalized.match(/\b(\d+(?:\.\d+)?)\b/);
    if (bareNum) {
      const n = Number(bareNum[1]);
      if (next.awaitingField === 'chapters' && n >= 1 && n <= 20) {
        next.chapterCount = Math.round(n);
      } else if (next.awaitingField === 'time' && n >= 0.5 && n <= 16) {
        next.availableMinutes = Math.round(n * 60);
      }
    }
  }

  if (next.awaitingField === 'difficult') {
    next.difficultChapters = extractDifficultChapters(rawText, next.chapterCount ?? 10);
    next.difficultAsked = true;
  }

  if (!next.subject) {
    next.awaitingField = 'subject';
    return {
      replyText:
        lang === 'punglish'
          ? 'Zaroor! Kehda subject padhna hai? Jiven Science, Maths, ya Physics.'
          : 'Sure! Which subject would you like to study?',
      language: lang,
      nextWizard: next,
    };
  }

  if (!next.chapterCount && !next.availableMinutes) {
    next.awaitingField = 'chapters_or_time';
    return {
      replyText:
        lang === 'punglish'
          ? `Bilkul! ${next.subject} de kinne chapters revise karne ne, te tere kol kinne ghante available ne?`
          : `Got it, ${next.subject}! How many chapters need revision, and how much time do you have available?`,
      language: lang,
      nextWizard: next,
    };
  }

  if (!next.chapterCount) {
    next.awaitingField = 'chapters';
    return {
      replyText:
        lang === 'punglish'
          ? `Badhiya! ${formatMinutesAsHours(next.availableMinutes!)} vich kinne chapters revise karne ne?`
          : `Sounds good! How many chapters do you want to cover in ${formatMinutesAsHours(next.availableMinutes!)}?`,
      language: lang,
      nextWizard: next,
    };
  }

  if (!next.availableMinutes) {
    next.awaitingField = 'time';
    return {
      replyText:
        lang === 'punglish'
          ? `Theek hai, ${next.chapterCount} chapters. Tere kol kinne ghante ya minutes available ne?`
          : `Great, ${next.chapterCount} chapters. How much time do you have available?`,
      language: lang,
      nextWizard: next,
    };
  }

  if (!next.difficultAsked) {
    next.awaitingField = 'difficult';
    return {
      replyText:
        lang === 'punglish'
          ? `Perfect! ${next.chapterCount} chapters vichon kehde chapters difficult lagde ne? (Jiven "chapter 2 and 4" ya "none" bol do)`
          : `Awesome! Which of those ${next.chapterCount} chapters feel most difficult? You can say something like "chapter 2 and 4" or "none".`,
      language: lang,
      nextWizard: next,
    };
  }

  return finalizePlannerSchedule(next, state, lang);
}

// -----------------------------------------------------------------------------
// Main Local Intent Interpreter
// -----------------------------------------------------------------------------

export function processVoiceCommand(params: {
  text: string;
  state: AppState;
  wizard: PlannerWizardState | null;
  hasPendingConfirmation: boolean;
  callbacks: VoiceEngineCallbacks;
}): VoiceEngineResult {
  const { text, state, wizard, hasPendingConfirmation, callbacks } = params;
  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();
  const lang = detectLanguage(trimmed);

  // 1. Handle direct yes/no confirmation when a confirmation card is active
  if (hasPendingConfirmation && !wizard?.active) {
    if (
      /^(yes|yep|yeah|sure|ok|okay|save|save it|confirm|go ahead|haan|hanji|ha|ji|bilkul|save kar de|save karde|kar de|karde|theek hai|done|delete it)\b/i.test(
        lower
      )
    ) {
      const handled = callbacks.confirmPendingActionFromVoice?.();
      if (handled) {
        return {
          replyText:
            lang === 'punglish'
              ? 'Theek hai! Main action confirm kar ditta hai.'
              : 'Done! I confirmed that action for you.',
          language: lang,
          nextWizard: null,
        };
      }
    }
    if (/^(no|nope|cancel|stop|don't|dont|nahi|naa|rehne de|mat kar)\b/i.test(lower)) {
      const cancelled = callbacks.cancelPendingActionFromVoice?.();
      if (cancelled) {
        return {
          replyText:
            lang === 'punglish'
              ? 'Koi gal nahi, main cancel kar ditta.'
              : 'Alright, I cancelled that action. Nothing was changed.',
          language: lang,
          nextWizard: null,
        };
      }
    }
  }

  // 2. Continue active multi-turn Smart Study Planner conversation
  if (wizard?.active) {
    return advancePlannerWizard(trimmed, wizard, state);
  }

  // 3. Smart Study Planner / Revision Schedule Intent
  if (
    /\b(schedule|timetable|time table|study plan|revision plan|revision schedule|exam|prep plan|plan for|banade|bana de)\b/.test(
      lower
    ) &&
    !/\b(delete|remove|open|show|go to)\b/.test(lower)
  ) {
    const newWizard: PlannerWizardState = {
      active: true,
      targetDate: extractTargetDate(trimmed),
      language: lang,
    };
    return advancePlannerWizard(trimmed, newWizard, state);
  }

  // 4. Delete Task (ALWAYS asks for confirmation first!)
  if (/\b(delete|remove|hata|hatao|mita)\b/.test(lower) && /\b(task|assignment|homework|todo|item)\b/.test(lower)) {
    const query = lower
      .replace(/\b(delete|remove|hata|hatao|mita|my|the|task|assignment|homework|todo|item|kar de|please)\b/g, ' ')
      .trim();

    const matched = state.tasks.find((t) => {
      const titleLower = t.title.toLowerCase();
      return query.length >= 2 && (titleLower.includes(query) || query.split(/\s+/).some((w) => w.length >= 3 && titleLower.includes(w)));
    });

    if (!matched) {
      return {
        replyText:
          lang === 'punglish'
            ? 'Mujhe oh task nahi milya. Task da thoda clear naam bolo, ya Tasks page vich jaake check karo.'
            : "I couldn't match that to an existing task. Could you mention a few words from the task title?",
        language: lang,
        nextWizard: null,
        routeLink: { path: '/app/tasks', label: 'Open My Tasks' },
      };
    }

    return {
      replyText:
        lang === 'punglish'
          ? `Safety check: main "${matched.title}" bina confirmation delete nahi karangi. Pakka delete kar devan?`
          : `Just to be safe, I won't delete "${matched.title}" without your confirmation. Should I remove it?`,
      language: lang,
      nextWizard: null,
      pendingAction: {
        type: 'delete_task',
        taskId: matched.id,
        taskTitle: matched.title,
      },
    };
  }

  // 5. Start Focus Session / Break Timer
  if (/\b(start|begin|launch|shuru|chala)\b/.test(lower) && /\b(focus|pomodoro|timer|session|break|padhai)\b/.test(lower)) {
    const isLongBreak = /\blong\s*break\b/.test(lower);
    const isShortBreak = !isLongBreak && /\b(short\s*break|break|aaram)\b/.test(lower);
    const mode: TimerMode = isLongBreak ? 'longBreak' : isShortBreak ? 'shortBreak' : 'focus';

    const mins =
      extractAvailableMinutes(trimmed) ??
      (mode === 'longBreak'
        ? state.settings.timer.longBreakMinutes
        : mode === 'shortBreak'
        ? state.settings.timer.shortBreakMinutes
        : state.settings.timer.focusMinutes);

    const subject = extractSubject(trimmed) ?? 'General';
    const clampedMins = Math.min(120, Math.max(1, mins));

    callbacks.launchFocusTimer({
      mode,
      durationMinutes: clampedMins,
      subject,
      taskTitle: mode === 'focus' ? `${subject} Voice Focus` : undefined,
    });
    callbacks.navigate('/app/focus');

    const modeLabel = mode === 'longBreak' ? 'long break' : mode === 'shortBreak' ? 'short break' : 'focus session';
    return {
      replyText:
        lang === 'punglish'
          ? `Chalo shuru! ${clampedMins} minute da ${modeLabel}${mode === 'focus' ? ` (${subject})` : ''} Focus Room vich start ho gaya hai. Best of luck!`
          : `Starting your ${clampedMins}-minute ${modeLabel}${mode === 'focus' ? ` for ${subject}` : ''} in the Focus Room right now. You've got this!`,
      language: lang,
      nextWizard: null,
      routeLink: { path: '/app/focus', label: 'Go to Focus Room' },
    };
  }

  // 6. Mark Habit Complete
  if (/\b(habit|routine|reading|practice|revision|homework)\b/.test(lower) && /\b(mark|complete|completed|done|finish|finished|tick|check|ho gaya|mukaya|kar de)\b/.test(lower)) {
    const todayKey = getRelativeDateKey(0);
    const words = lower
      .replace(/\b(mark|complete|completed|done|finish|finished|tick|check|my|habit|routine|as|for|today|ajj|kar|de|karde|ho|gaya|please)\b/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3);

    const matchedHabit = state.habits.find((h) => {
      const titleLower = h.title.toLowerCase();
      return words.some((w) => titleLower.includes(w));
    });

    if (matchedHabit) {
      if (matchedHabit.completedDates.includes(todayKey)) {
        return {
          replyText:
            lang === 'punglish'
              ? `"${matchedHabit.title}" ajj pehlan hi complete mark ho chuka hai! Shabash!`
              : `Nice work—"${matchedHabit.title}" is already marked complete for today.`,
          language: lang,
          nextWizard: null,
          routeLink: { path: '/app/habits', label: 'Open Habit Tracker' },
        };
      }
      callbacks.toggleHabitDate(matchedHabit.id, todayKey);
      return {
        replyText:
          lang === 'punglish'
            ? `Done! "${matchedHabit.title}" nu ajj lai complete mark kar ditta. Streak badiya chal rahi hai!`
            : `Awesome! I marked "${matchedHabit.title}" complete for today in your Habit Tracker.`,
        language: lang,
        nextWizard: null,
        routeLink: { path: '/app/habits', label: 'Open Habit Tracker' },
      };
    }
  }

  // 7. Complete an existing task
  if (/\b(mark|complete|done|finish|mukaya|ho gaya)\b/.test(lower) && /\b(task|homework|assignment|lab|essay|set)\b/.test(lower)) {
    const words = lower
      .replace(/\b(mark|complete|completed|done|finish|finished|my|the|task|as|kar|de|karde|ho|gaya|please)\b/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3);

    const matchedTask = state.tasks.find((t) => {
      if (t.completed) return false;
      const titleLower = t.title.toLowerCase();
      return words.some((w) => titleLower.includes(w));
    });

    if (matchedTask) {
      callbacks.toggleTaskComplete(matchedTask.id);
      return {
        replyText:
          lang === 'punglish'
            ? `Shabash! Task "${matchedTask.title}" nu complete mark kar ditta.`
            : `Nice work! I marked "${matchedTask.title}" as completed.`,
        language: lang,
        nextWizard: null,
        routeLink: { path: '/app/tasks', label: 'Open My Tasks' },
      };
    }
  }

  // 8. Add Task
  if (/\b(add|create|new|remind|jod|likh)\b/.test(lower) && /\b(task|homework|assignment|essay|lab|revision|notes|quiz|reading|project|chapter)\b/.test(lower)) {
    const subject = extractSubject(trimmed) ?? 'General';
    const deadline = extractTargetDate(trimmed);
    const estMins = extractAvailableMinutes(trimmed) ?? 45;
    const priority: Priority = /\b(urgent|important|high|exam|zaroori)\b/.test(lower)
      ? 'High'
      : /\b(low|later|optional)\b/.test(lower)
      ? 'Low'
      : 'Medium';

    // Clean title naturally from command framing
    let cleanedTitle = trimmed
      .replace(/^(focusflow[, ]*)?(please\s*)?(can you\s*)?(add|create|make|new)\s+(a|an|my)?\s*/i, '')
      .replace(/\s*(for|by|due)\s*(today|tomorrow|day after tomorrow|ajj|kal)\s*$/i, '')
      .replace(/\s*(task\s*)?(add kar de|add karde|kar de|karde|likh de|jod de)\s*$/i, '')
      .replace(/\btask\b$/i, '')
      .trim();

    if (cleanedTitle.length < 3) {
      cleanedTitle = `${subject} Homework`;
    } else {
      cleanedTitle = cleanedTitle.charAt(0).toUpperCase() + cleanedTitle.slice(1);
    }

    callbacks.addTask({
      title: cleanedTitle,
      subject,
      priority,
      deadline,
      estimatedMinutes: estMins,
    });

    const isTomorrow = deadline === getRelativeDateKey(1);
    const dueLabel = isTomorrow ? 'tomorrow' : deadline === getRelativeDateKey(0) ? 'today' : deadline;

    return {
      replyText:
        lang === 'punglish'
          ? `Done! "${cleanedTitle}" (${subject}) ${isTomorrow ? 'kal' : 'ajj'} lai My Tasks vich save ho gaya hai.`
          : `Saved! I added "${cleanedTitle}" under ${subject}, due ${dueLabel} (${priority} priority).`,
      language: lang,
      nextWizard: null,
      routeLink: { path: '/app/tasks', label: 'View in My Tasks' },
    };
  }

  // 9. Query study time / stats / streak
  if (
    /\b(how many|how much|total|hours?|minutes?|time|streak|stats|progress|kinna|kinne|padheya)\b/.test(lower) &&
    /\b(study|studied|focus|focused|week|today|ajj|streak|hours?|time|padheya|padhai)\b/.test(lower)
  ) {
    const todayMins = getTodayFocusMinutes(state);
    const weekMins = getWeeklyFocusMinutes(state);
    const streak = calculateOverallStreak(state);
    const completedTasks = state.tasks.filter((t) => t.completed).length;

    const asksToday = /\b(today|ajj|aaj)\b/.test(lower) && !/\bweek\b/.test(lower);
    const asksStreak = /\bstreak\b/.test(lower);

    if (asksStreak) {
      return {
        replyText:
          lang === 'punglish'
            ? `Teri current study streak ${streak} day${streak === 1 ? '' : 's'} di hai! Daily thoda padh ke isnu hor vadhau.`
            : `Your current study streak is ${streak} day${streak === 1 ? '' : 's'}. Keep showing up daily to grow it!`,
        language: lang,
        nextWizard: null,
        routeLink: { path: '/app/analytics', label: 'Open Analytics' },
      };
    }

    if (asksToday) {
      return {
        replyText:
          lang === 'punglish'
            ? `Ajj tusi ${formatMinutesAsHours(todayMins)} focused study kitti hai, te is week total ${formatMinutesAsHours(weekMins)}. Daily goal ${state.settings.dailyGoalMinutes} min da hai.`
            : `Today you've focused for ${formatMinutesAsHours(todayMins)} out of your ${formatMinutesAsHours(state.settings.dailyGoalMinutes)} daily goal. This week totals ${formatMinutesAsHours(weekMins)}.`,
        language: lang,
        nextWizard: null,
        routeLink: { path: '/app/analytics', label: 'Open Analytics' },
      };
    }

    return {
      replyText:
        lang === 'punglish'
          ? `Is hafte tusi ${formatMinutesAsHours(weekMins)} study kitti hai (${formatMinutesAsHours(todayMins)} ajj). Total ${completedTasks} tasks complete hoye ne te streak ${streak} day${streak === 1 ? '' : 's'} hai!`
          : `You've studied ${formatMinutesAsHours(weekMins)} this week (${formatMinutesAsHours(todayMins)} today), with ${completedTasks} completed tasks and a ${streak}-day study streak.`,
      language: lang,
      nextWizard: null,
      routeLink: { path: '/app/analytics', label: 'Open Analytics' },
    };
  }

  // 10. Show Pending Tasks
  if (/\b(pending|open|remaining|left|show|list|dikhao|vekhao|baaki)\b/.test(lower) && /\b(tasks?|homework|assignments?|todo)\b/.test(lower)) {
    const pending = state.tasks.filter((t) => !t.completed);
    if (pending.length === 0) {
      return {
        replyText:
          lang === 'punglish'
            ? 'Waah! Koi pending task nahi hai — tusi saare tasks complete kar laye ne!'
            : 'Nice! You have zero pending tasks right now. Everything is caught up.',
        language: lang,
        nextWizard: null,
        routeLink: { path: '/app/tasks', label: 'Open My Tasks' },
      };
    }

    const preview = pending.slice(0, 5);
    return {
      replyText:
        lang === 'punglish'
          ? `Tere kol ${pending.length} pending task${pending.length === 1 ? '' : 's'} ne. Main top ${preview.length} ethe dikha rahi haan:`
          : `You have ${pending.length} pending task${pending.length === 1 ? '' : 's'}. Here are your top ${preview.length}:`,
      language: lang,
      nextWizard: null,
      taskPreviewIds: preview.map((t) => t.id),
      routeLink: { path: '/app/tasks', label: 'Manage All Tasks' },
    };
  }

  // 11. Theme Switching
  if (/\b(dark mode|light mode|theme|night mode)\b/.test(lower)) {
    const wantsDark = /\b(dark|night)\b/.test(lower);
    const wantsLight = /\blight\b/.test(lower);
    if (wantsDark) {
      callbacks.updateSettings({ theme: 'dark' });
    } else if (wantsLight) {
      callbacks.updateSettings({ theme: 'light' });
    } else {
      callbacks.toggleTheme();
    }
    const modeName = wantsDark ? 'dark' : wantsLight ? 'light' : state.settings.theme === 'dark' ? 'light' : 'dark';
    return {
      replyText:
        lang === 'punglish'
          ? `Theek hai, ${modeName} mode on kar ditta.`
          : `Switched FocusFlow to ${modeName} mode for you.`,
      language: lang,
      nextWizard: null,
    };
  }

  // 12. Navigation Commands
  const navTargets: Array<{ regex: RegExp; path: string; label: string }> = [
    { regex: /\b(analytics|charts?|stats?|report|graphs?)\b/, path: '/app/analytics', label: 'Analytics' },
    { regex: /\b(planner|calendar|schedule page|timetable page)\b/, path: '/app/planner', label: 'Study Planner' },
    { regex: /\b(focus room|timer page|pomodoro page|focus timer)\b/, path: '/app/focus', label: 'Focus Room' },
    { regex: /\b(tasks?|assignments?|to-?do list)\b/, path: '/app/tasks', label: 'My Tasks' },
    { regex: /\b(habits?|routines?|streaks? page)\b/, path: '/app/habits', label: 'Habit Tracker' },
    { regex: /\b(achievements?|badges?|milestones?)\b/, path: '/app/achievements', label: 'Achievements' },
    { regex: /\b(settings?|preferences?|profile)\b/, path: '/app/settings', label: 'Settings' },
    { regex: /\b(presentation|slides?|projector|present mode)\b/, path: '/present', label: 'Presentation Mode' },
    { regex: /\b(overview|home|dashboard)\b/, path: '/app', label: 'Overview' },
  ];

  if (/\b(open|go to|navigate|show|switch|kholo|khol|dikhao|le chal|chalo)\b/.test(lower)) {
    const match = navTargets.find((n) => n.regex.test(lower));
    if (match) {
      callbacks.navigate(match.path);
      return {
        replyText:
          lang === 'punglish'
            ? `Khul gaya! Main ${match.label} open kar ditta hai.`
            : `Opening ${match.label} for you now.`,
        language: lang,
        nextWizard: null,
        routeLink: { path: match.path, label: `Open ${match.label}` },
      };
    }
  }

  // 13. Greetings / Help
  if (/\b(hi|hello|hey|sat sri akal|namaste|good morning|good evening|good afternoon|what can you do|help)\b/.test(lower)) {
    return {
      replyText:
        lang === 'punglish'
          ? 'Sat Sri Akal! Main FocusFlow Voice AI haan. Tusi menu bol sakde ho: "Ajj mera Science da exam hai, revision schedule bana de", "Add Maths homework for tomorrow", ya "Start a 25-minute focus session".'
          : "Hey! I'm FocusFlow Voice AI—your free local study companion. Try saying \"Create a Science revision schedule\", \"Add Maths homework for tomorrow\", \"Start a 25-minute focus session\", or \"How many hours did I study this week?\"",
      language: lang,
      nextWizard: null,
    };
  }

  // 14. Friendly fallback
  return {
    replyText:
      lang === 'punglish'
        ? 'Main eh command poori samjh nahi paayi, par main study plan banana, tasks add karna, focus timer start karna, habits complete karna te analytics kholna kar sakdi haan. Koi example try karo!'
        : "I didn't quite catch that command. I can build revision schedules, add tasks, start focus sessions, mark habits done, check your study hours, or open any dashboard page.",
    language: lang,
    nextWizard: null,
  };
}

export function createVoiceMessage(
  partial: Omit<VoiceMessage, 'id' | 'timestamp'>
): VoiceMessage {
  return {
    ...partial,
    id: `vmsg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  };
}
