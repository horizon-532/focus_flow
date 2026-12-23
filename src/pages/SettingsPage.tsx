import { useEffect, useMemo, useState } from 'react';
import { Mic, Moon, RotateCcw, Sun, Trash2, Volume2 } from 'lucide-react';
import { useFocusFlow } from '../context/FocusFlowContext';
import type { VoiceLanguageMode } from '../types/focusflow';
import {
  getAvailableVoices,
  getRankedVoices,
  getVoiceQualityLabel,
  isSpeechSynthesisSupported,
  speakText,
} from '../utils/voiceSpeech';

export function SettingsPage() {
  const {
    state,
    toggleTheme,
    updateSettings,
    updateTimerSettings,
    updateVoicePreferences,
    clearVoiceHistory,
    setVoiceOpen,
    resetToSampleData,
    clearAllData,
    pushToast,
  } = useFocusFlow();

  const [studentName, setStudentName] = useState(state.settings.studentName);
  const [email, setEmail] = useState(state.settings.email);
  const [confirmClear, setConfirmClear] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!isSpeechSynthesisSupported()) return;
    const load = () => setVoices(getAvailableVoices());
    load();
    window.speechSynthesis.addEventListener?.('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', load);
  }, []);

  const rankedVoices = useMemo(
    () => getRankedVoices(voices, state.settings.voice?.recognitionLang ?? 'en-IN'),
    [voices, state.settings.voice?.recognitionLang]
  );

  const handleSaveProfile = () => {
    updateSettings({
      studentName: studentName.trim() || 'Student',
      email: email.trim(),
    });
    pushToast({ title: 'Profile preferences saved', tone: 'success' });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Customize your profile, theme, focus intervals, and local browser data.
        </p>
      </div>

      {/* Appearance */}
      <section className="rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Appearance
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Currently using {state.settings.theme === 'dark' ? 'Deep Midnight dark mode' : 'Clean light mode'}.
          </p>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
        >
          {state.settings.theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4 text-amber-400" />
              Switch to Light
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-[#456BFF]" />
              Switch to Dark
            </>
          )}
        </button>
      </section>

      {/* Profile */}
      <section className="rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Student Profile
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Full Name</span>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Email Address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </label>
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSaveProfile}
            className="px-4 py-2 rounded-xl bg-[#456BFF] hover:bg-[#3558EE] text-white text-sm font-medium transition-colors"
          >
            Save Profile
          </button>
        </div>
      </section>

      {/* Goals & Timer */}
      <section className="rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-6 space-y-5">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Study Goals & Timer Defaults
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Daily study target (minutes)</span>
            <input
              type="number"
              min={15}
              max={600}
              value={state.settings.dailyGoalMinutes}
              onChange={(e) => updateSettings({ dailyGoalMinutes: Math.max(15, Number(e.target.value) || 15) })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:text-white"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Weekly study target (minutes)</span>
            <input
              type="number"
              min={60}
              max={4200}
              value={state.settings.weeklyGoalMinutes}
              onChange={(e) => updateSettings({ weeklyGoalMinutes: Math.max(60, Number(e.target.value) || 60) })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:text-white"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Focus (min)', key: 'focusMinutes' as const, min: 1, max: 120 },
            { label: 'Short break (min)', key: 'shortBreakMinutes' as const, min: 1, max: 30 },
            { label: 'Long break (min)', key: 'longBreakMinutes' as const, min: 5, max: 60 },
          ].map((field) => (
            <label key={field.key} className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{field.label}</span>
              <input
                type="number"
                min={field.min}
                max={field.max}
                value={state.settings.timer[field.key]}
                onChange={(e) =>
                  updateTimerSettings({
                    [field.key]: Math.max(field.min, Math.min(field.max, Number(e.target.value) || field.min)),
                  })
                }
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 dark:text-white"
              />
            </label>
          ))}
        </div>

        <label className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 cursor-pointer">
          <div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">Completion chime</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Play a gentle tone when a focus or break session finishes</p>
          </div>
          <input
            type="checkbox"
            checked={state.settings.timer.soundEnabled}
            onChange={(e) => updateTimerSettings({ soundEnabled: e.target.checked })}
            className="w-4.5 h-4.5 accent-[#456BFF]"
          />
        </label>
      </section>

      {/* Voice AI Preferences */}
      <section className="rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              FocusFlow Voice AI
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              100% free browser-native voice assistant supporting English and Punjabi-English (Punglish).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setVoiceOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#456BFF] hover:bg-[#3558EE] text-white text-sm font-medium transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            <Mic className="w-4 h-4" />
            Open Assistant
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Recognition language
            </span>
            <select
              value={state.settings.voice?.recognitionLang ?? 'en-IN'}
              onChange={(e) =>
                updateVoicePreferences({ recognitionLang: e.target.value as VoiceLanguageMode })
              }
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            >
              <option value="en-IN">English &amp; Punglish (en-IN)</option>
              <option value="en-US">English (en-US)</option>
              <option value="pa-IN">Punjabi (pa-IN)</option>
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Spoken reply speed ({(state.settings.voice?.speechRate ?? 0.94).toFixed(2)}x)
            </span>
            <input
              type="range"
              min={0.75}
              max={1.25}
              step={0.05}
              value={state.settings.voice?.speechRate ?? 0.94}
              onChange={(e) => updateVoicePreferences({ speechRate: Number(e.target.value) })}
              className="w-full accent-[#456BFF] mt-2.5"
            />
          </label>
        </div>

        {rankedVoices.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Speaker voice (ranked clearest first)
              </span>
              <button
                type="button"
                onClick={() =>
                  speakText({
                    text: 'Hi! I am FocusFlow Voice AI. Your study plan is ready whenever you are.',
                    rate: state.settings.voice?.speechRate ?? 0.94,
                    langMode: state.settings.voice?.recognitionLang ?? 'en-IN',
                    voiceName: state.settings.voice?.selectedVoiceName ?? '',
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-[#456BFF] dark:text-[#38BDF8] hover:underline"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Test Voice
              </button>
            </div>
            <select
              aria-label="Speaker voice"
              value={
                rankedVoices.some((v) => v.name === state.settings.voice?.selectedVoiceName)
                  ? state.settings.voice?.selectedVoiceName ?? ''
                  : ''
              }
              onChange={(e) => updateVoicePreferences({ selectedVoiceName: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            >
              <option value="">Auto (clearest natural English voice)</option>
              {rankedVoices.slice(0, 20).map((v, idx) => (
                <option key={`${v.voiceURI || v.name}-${v.lang}-${idx}`} value={v.name}>
                  {v.name} ({v.lang} · {getVoiceQualityLabel(v)})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={state.settings.voice?.speakResponses ?? true}
              onChange={(e) => updateVoicePreferences({ speakResponses: e.target.checked })}
              className="w-4.5 h-4.5 accent-[#456BFF]"
            />
            <span className="text-sm text-slate-700 dark:text-slate-200">
              Speak assistant responses aloud
            </span>
          </label>

          <button
            type="button"
            onClick={() => {
              clearVoiceHistory();
              pushToast({ title: 'Voice conversation history cleared' });
            }}
            className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline"
          >
            Clear voice history ({state.voiceHistory?.length ?? 0})
          </button>
        </div>
      </section>

      {/* Local Data Management */}
      <section className="rounded-2xl bg-white dark:bg-[#121931] border border-slate-200/90 dark:border-slate-800 p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Local Data & Demonstration Mode
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Restore sample student data for presentations or wipe your local workspace to start fresh.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={resetToSampleData}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Restore Sample Data
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900/60 text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Clear All Data
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  clearAllData();
                  setConfirmClear(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium transition-colors"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
