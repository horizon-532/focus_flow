import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Check,
  Mic,
  MicOff,
  Send,
  SlidersHorizontal,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useFocusFlow } from '../context/FocusFlowContext';
import type {
  PlannerWizardState,
  VoiceLanguageMode,
  VoiceMessage,
} from '../types/focusflow';
import { createVoiceMessage, processVoiceCommand } from '../utils/voiceAssistantEngine';
import {
  getAvailableVoices,
  getRankedVoices,
  getRecognitionLangCode,
  getSpeechRecognitionCtor,
  getVoiceQualityLabel,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  mapSpeechErrorMessage,
  pickFriendlyVoice,
  speakText,
  stopSpeaking,
  type SpeechRecognitionLike,
} from '../utils/voiceSpeech';

const QUICK_PROMPTS = [
  'Ajj mera Science da exam hai, revision schedule bana de.',
  'Add Maths homework for tomorrow',
  'Start a 25-minute focus session',
  'How many hours did I study this week?',
  'Show my pending tasks',
  'Open my Analytics',
];

export function VoiceAssistantDrawer() {
  const navigate = useNavigate();
  const {
    state,
    voiceOpen,
    setVoiceOpen,
    addTask,
    deleteTask,
    deleteStudySession,
    toggleTaskComplete,
    toggleHabitDate,
    toggleTheme,
    updateSettings,
    updateVoicePreferences,
    appendVoiceMessage,
    updateVoiceMessage,
    clearVoiceHistory,
    saveStudySessionsBatch,
    launchFocusTimer,
  } = useFocusFlow();

  const voicePrefs = state.settings.voice ?? {
    speakResponses: true,
    speechRate: 0.94,
    recognitionLang: 'en-IN' as VoiceLanguageMode,
    selectedVoiceName: '',
  };

  const messages = state.voiceHistory ?? [];
  const recognitionSupported = useMemo(() => isSpeechRecognitionSupported(), []);
  const synthesisSupported = useMemo(() => isSpeechSynthesisSupported(), []);

  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [textInput, setTextInput] = useState('');
  const [micError, setMicError] = useState('');
  const [micPermissionDenied, setMicPermissionDenied] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [wizard, setWizard] = useState<PlannerWizardState | null>(null);
  const [pendingTranscriptReview, setPendingTranscriptReview] = useState<{
    text: string;
    via: 'voice' | 'text';
  } | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef(state);
  const wizardRef = useRef(wizard);

  stateRef.current = state;
  wizardRef.current = wizard;

  // Load browser speech synthesis voices
  useEffect(() => {
    if (!synthesisSupported) return;
    const loadVoices = () => setVoices(getAvailableVoices());
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [synthesisSupported]);

  const rankedVoices = useMemo(
    () => getRankedVoices(voices, voicePrefs.recognitionLang),
    [voices, voicePrefs.recognitionLang]
  );

  const activeVoice = useMemo(
    () => pickFriendlyVoice(voices, voicePrefs.selectedVoiceName, voicePrefs.recognitionLang),
    [voices, voicePrefs.selectedVoiceName, voicePrefs.recognitionLang]
  );

  const handleTestVoice = () => {
    speakText({
      text: 'Hi! I am FocusFlow Voice AI. Your study plan is ready whenever you are.',
      rate: voicePrefs.speechRate,
      langMode: voicePrefs.recognitionLang,
      voiceName: voicePrefs.selectedVoiceName,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  // Seed friendly welcome message on first open if history is empty
  useEffect(() => {
    if (!voiceOpen) return;
    if ((state.voiceHistory ?? []).length === 0) {
      appendVoiceMessage(
        createVoiceMessage({
          role: 'assistant',
          language: 'en',
          text: "Hi! I'm FocusFlow Voice AI — 100% free and running right inside your browser. Press the mic button to speak in English or Punjabi-English (Punglish), or type below anytime.",
        })
      );
    }
  }, [voiceOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-scroll to latest message
  useEffect(() => {
    if (voiceOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, interimTranscript, pendingTranscriptReview, voiceOpen]);

  // Stop audio capture/speech cleanly on unmount
  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      stopSpeaking();
    };
  }, []);

  // Close drawer with Escape (if not actively listening)
  useEffect(() => {
    if (!voiceOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isListening) {
          recognitionRef.current?.stop();
        } else if (isSpeaking) {
          stopSpeaking();
          setIsSpeaking(false);
        } else {
          setVoiceOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [voiceOpen, isListening, isSpeaking, setVoiceOpen]);

  const speakReply = useCallback(
    (text: string, lang: 'en' | 'punglish') => {
      if (!voicePrefs.speakResponses || !synthesisSupported) return;
      speakText({
        text,
        rate: voicePrefs.speechRate,
        langMode: lang === 'punglish' && voicePrefs.recognitionLang === 'en-US' ? 'en-IN' : voicePrefs.recognitionLang,
        voiceName: voicePrefs.selectedVoiceName,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
    },
    [voicePrefs.speakResponses, voicePrefs.speechRate, voicePrefs.recognitionLang, voicePrefs.selectedVoiceName, synthesisSupported]
  );

  const handleConfirmAction = useCallback(
    (msg: VoiceMessage, mode: 'confirm' | 'append' | 'replace' = 'confirm') => {
      const action = msg.pendingAction;
      if (!action || msg.actionStatus !== 'pending') return;

      if (action.type === 'save_schedule' && action.slots) {
        const shouldReplace = mode === 'replace' && action.date;
        const count = saveStudySessionsBatch(action.slots, shouldReplace ? { replaceDate: action.date } : undefined);
        updateVoiceMessage(msg.id, {
          actionStatus: shouldReplace ? 'replaced' : action.hasExistingOnDate ? 'appended' : 'confirmed',
        });
        const confirmText =
          msg.language === 'punglish'
            ? `Saved! ${count} revision blocks ${action.date} lai Study Planner vich add ho gaye ne. All the best!`
            : `Saved! I added ${count} revision blocks for ${action.date} to your Study Planner.`;
        appendVoiceMessage(
          createVoiceMessage({
            role: 'assistant',
            text: confirmText,
            language: msg.language ?? 'en',
            routeLink: { path: '/app/planner', label: 'View Study Planner' },
          })
        );
        speakReply(confirmText, msg.language ?? 'en');
        navigate('/app/planner');
      } else if (action.type === 'delete_task' && action.taskId) {
        deleteTask(action.taskId);
        updateVoiceMessage(msg.id, { actionStatus: 'confirmed' });
        const confirmText = `Deleted "${action.taskTitle}" from your tasks.`;
        appendVoiceMessage(
          createVoiceMessage({
            role: 'assistant',
            text: confirmText,
            language: msg.language ?? 'en',
          })
        );
        speakReply(confirmText, msg.language ?? 'en');
      } else if (action.type === 'delete_session' && action.sessionId) {
        deleteStudySession(action.sessionId);
        updateVoiceMessage(msg.id, { actionStatus: 'confirmed' });
      }
    },
    [
      saveStudySessionsBatch,
      deleteTask,
      deleteStudySession,
      updateVoiceMessage,
      appendVoiceMessage,
      speakReply,
      navigate,
    ]
  );

  const handleCancelAction = useCallback(
    (msg: VoiceMessage) => {
      if (!msg.pendingAction || msg.actionStatus !== 'pending') return;
      updateVoiceMessage(msg.id, { actionStatus: 'cancelled' });
      const text =
        msg.language === 'punglish'
          ? 'Theek hai, action cancel kar ditta. Kuch vi change nahi hoya.'
          : 'Okay, cancelled. Nothing was saved or deleted.';
      appendVoiceMessage(
        createVoiceMessage({
          role: 'assistant',
          text,
          language: msg.language ?? 'en',
        })
      );
    },
    [updateVoiceMessage, appendVoiceMessage]
  );

  const getLatestPendingMessage = useCallback((): VoiceMessage | null => {
    const list = stateRef.current.voiceHistory ?? [];
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i].pendingAction && list[i].actionStatus === 'pending') {
        return list[i];
      }
    }
    return null;
  }, []);

  const executeCommand = useCallback(
    (rawText: string, via: 'voice' | 'text') => {
      const cleaned = rawText.trim();
      if (!cleaned) return;
      setPendingTranscriptReview(null);
      setInterimTranscript('');
      setMicError('');

      appendVoiceMessage(
        createVoiceMessage({
          role: 'user',
          text: cleaned,
          recognizedVia: via,
        })
      );

      const latestPending = getLatestPendingMessage();

      const result = processVoiceCommand({
        text: cleaned,
        state: stateRef.current,
        wizard: wizardRef.current,
        hasPendingConfirmation: Boolean(latestPending),
        callbacks: {
          addTask,
          toggleTaskComplete,
          toggleHabitDate,
          toggleTheme,
          updateSettings: (partial) => updateSettings(partial),
          navigate: (path) => navigate(path),
          launchFocusTimer,
          confirmPendingActionFromVoice: () => {
            if (!latestPending) return false;
            handleConfirmAction(latestPending, latestPending.pendingAction?.hasExistingOnDate ? 'append' : 'confirm');
            return true;
          },
          cancelPendingActionFromVoice: () => {
            if (!latestPending) return false;
            handleCancelAction(latestPending);
            return true;
          },
        },
      });

      setWizard(result.nextWizard);

      // Avoid double assistant reply when confirm/cancel already appended one
      if (latestPending && !result.pendingAction && !result.nextWizard) {
        const lower = cleaned.toLowerCase();
        const wasHandledYesNo =
          /^(yes|yep|yeah|sure|ok|okay|save|save it|confirm|go ahead|haan|hanji|ha|ji|bilkul|save kar de|save karde|kar de|karde|theek hai|done|delete it|no|nope|cancel|stop|don't|dont|nahi|naa|rehne de|mat kar)\b/i.test(
            lower
          );
        if (wasHandledYesNo) return;
      }

      appendVoiceMessage(
        createVoiceMessage({
          role: 'assistant',
          text: result.replyText,
          language: result.language,
          schedulePreview: result.schedulePreview,
          pendingAction: result.pendingAction,
          actionStatus: result.pendingAction ? 'pending' : undefined,
          taskPreviewIds: result.taskPreviewIds,
          routeLink: result.routeLink,
        })
      );

      speakReply(result.replyText, result.language);
    },
    [
      appendVoiceMessage,
      getLatestPendingMessage,
      addTask,
      toggleTaskComplete,
      toggleHabitDate,
      toggleTheme,
      updateSettings,
      navigate,
      launchFocusTimer,
      handleConfirmAction,
      handleCancelAction,
      speakReply,
    ]
  );

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore stop errors
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(async () => {
    setMicError('');
    stopSpeaking();
    setIsSpeaking(false);

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicError('Voice recognition is not supported in this browser. Try Chrome or Edge, or type below.');
      return;
    }

    // Request mic permission politely via getUserMedia when available
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
        setMicPermissionDenied(false);
      } catch {
        setMicPermissionDenied(true);
        setMicError(
          'Microphone permission was denied. Enable microphone access in your browser settings or type your command below.'
        );
        return;
      }
    }

    try {
      const recognition = new Ctor();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.lang = getRecognitionLangCode(voicePrefs.recognitionLang);

      let finalTranscript = '';
      let latestTranscript = '';

      recognition.onstart = () => {
        setIsListening(true);
        setInterimTranscript('');
        setPendingTranscriptReview(null);
      };

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0]?.transcript ?? '';
          if (event.results[i].isFinal) {
            finalTranscript += piece;
          } else {
            interim += piece;
          }
        }
        latestTranscript = (finalTranscript || interim).trim();
        setInterimTranscript(finalTranscript || interim);
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicPermissionDenied(true);
        }
        const msg = mapSpeechErrorMessage(event.error);
        if (msg) setMicError(msg);
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
        const captured = (finalTranscript || latestTranscript).trim();
        if (captured) {
          // For safety, show recognized speech visibly before executing destructive/schedule actions
          const lower = captured.toLowerCase();
          const isImportant =
            /\b(delete|remove|hata|overwrite|replace|save)\b/.test(lower) && !wizardRef.current?.active;
          if (isImportant) {
            setInterimTranscript('');
            setPendingTranscriptReview({ text: captured, via: 'voice' });
          } else {
            executeCommand(captured, 'voice');
          }
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setMicError('Could not start the microphone. Please try again or use text input.');
    }
  }, [voicePrefs.recognitionLang, executeCommand]);

  const handleMicButtonClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleTextSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    executeCommand(textInput.trim(), 'text');
    setTextInput('');
  };

  const handleStopSpeaking = () => {
    stopSpeaking();
    setIsSpeaking(false);
  };

  const statusText = isListening
    ? 'Listening…'
    : isSpeaking
    ? 'Speaking…'
    : micPermissionDenied
    ? 'Mic blocked'
    : wizard?.active
    ? 'Planning schedule'
    : 'Ready';

  return (
    <AnimatePresence>
      {voiceOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[2px]"
          onClick={() => setVoiceOpen(false)}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            aria-label="FocusFlow Voice AI Assistant"
            className="w-full sm:w-[440px] max-w-full h-full bg-white dark:bg-[#0E1529] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                {/* Animated Orb */}
                <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">
                  {(isListening || isSpeaking) && (
                    <motion.span
                      initial={{ scale: 0.9, opacity: 0.6 }}
                      animate={{ scale: 1.45, opacity: 0 }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'easeOut' }}
                      className={`absolute inset-0 rounded-full ${
                        isListening ? 'bg-[#456BFF]/35' : 'bg-[#A78BFA]/35'
                      }`}
                    />
                  )}
                  <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-[#456BFF] via-[#7C8BFF] to-[#38BDF8] flex items-center justify-center text-white shadow-sm">
                    {isSpeaking ? (
                      <div className="flex items-center gap-0.5 h-4">
                        {[0, 1, 2, 3].map((i) => (
                          <motion.span
                            key={i}
                            animate={{ height: ['5px', '14px', '6px'] }}
                            transition={{ duration: 0.65, repeat: Infinity, delay: i * 0.12 }}
                            className="w-0.5 rounded-full bg-white"
                          />
                        ))}
                      </div>
                    ) : (
                      <Mic className="w-4.5 h-4.5" />
                    )}
                  </div>
                </div>

                <div className="min-w-0">
                  <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                    FocusFlow Voice AI
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {statusText} · English &amp; Punglish · Free browser voice
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {isSpeaking && (
                  <button
                    type="button"
                    onClick={handleStopSpeaking}
                    aria-label="Stop speaking"
                    title="Stop speaking"
                    className="p-2 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                  >
                    <Square className="w-4 h-4 fill-current" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => updateVoicePreferences({ speakResponses: !voicePrefs.speakResponses })}
                  aria-label={voicePrefs.speakResponses ? 'Mute spoken replies' : 'Unmute spoken replies'}
                  title={voicePrefs.speakResponses ? 'Spoken replies on' : 'Spoken replies muted'}
                  className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {voicePrefs.speakResponses ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setSettingsOpen((v) => !v)}
                  aria-label="Voice settings"
                  title="Voice settings"
                  className={`p-2 rounded-lg transition-colors ${
                    settingsOpen
                      ? 'bg-[#456BFF]/10 text-[#456BFF] dark:text-[#38BDF8]'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setVoiceOpen(false)}
                  aria-label="Close Voice AI"
                  className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Expandable Settings Panel */}
            <AnimatePresence>
              {settingsOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] shrink-0"
                >
                  <div className="p-4 space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-3">
                      <label className="space-y-1">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">Listening language</span>
                        <select
                          value={voicePrefs.recognitionLang}
                          onChange={(e) =>
                            updateVoicePreferences({ recognitionLang: e.target.value as VoiceLanguageMode })
                          }
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#121931] px-2.5 py-1.5 text-slate-800 dark:text-slate-100"
                        >
                          <option value="en-IN">English / Punglish (IN)</option>
                          <option value="en-US">English (US)</option>
                          <option value="pa-IN">Punjabi (pa-IN)</option>
                        </select>
                      </label>

                      <label className="space-y-1">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">
                          Speech speed ({voicePrefs.speechRate.toFixed(1)}x)
                        </span>
                        <input
                          type="range"
                          min={0.8}
                          max={1.3}
                          step={0.1}
                          value={voicePrefs.speechRate}
                          onChange={(e) => updateVoicePreferences({ speechRate: Number(e.target.value) })}
                          className="w-full accent-[#456BFF] mt-1.5"
                        />
                      </label>
                    </div>

                    {rankedVoices.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-500 dark:text-slate-400 font-medium">
                            Speaker voice {activeVoice ? `· ${activeVoice.name}` : ''}
                          </span>
                          <button
                            type="button"
                            onClick={handleTestVoice}
                            className="inline-flex items-center gap-1 text-[#456BFF] dark:text-[#38BDF8] font-medium hover:underline shrink-0"
                          >
                            <Volume2 className="w-3 h-3" />
                            Test voice
                          </button>
                        </div>
                        <select
                          aria-label="Speaker voice"
                          value={
                            rankedVoices.some((v) => v.name === voicePrefs.selectedVoiceName)
                              ? voicePrefs.selectedVoiceName
                              : ''
                          }
                          onChange={(e) => updateVoicePreferences({ selectedVoiceName: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#121931] px-2.5 py-1.5 text-slate-800 dark:text-slate-100"
                        >
                          <option value="">
                            Auto (clearest available{activeVoice ? ` — ${getVoiceQualityLabel(activeVoice)}` : ''})
                          </option>
                          {rankedVoices.slice(0, 20).map((v, idx) => (
                            <option key={`${v.voiceURI || v.name}-${v.lang}-${idx}`} value={v.name}>
                              {v.name} ({v.lang} · {getVoiceQualityLabel(v)})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-slate-500 dark:text-slate-400">
                        {messages.length} saved messages (local only)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          clearVoiceHistory();
                          setWizard(null);
                        }}
                        className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 hover:underline font-medium"
                      >
                        <Trash2 className="w-3 h-3" />
                        Clear chat
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Unsupported Browser / Permission Banner */}
            {(!recognitionSupported || micError) && (
              <div className="px-4 py-2.5 bg-amber-50 dark:bg-amber-950/35 border-b border-amber-200/70 dark:border-amber-800/50 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200 shrink-0">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  {!recognitionSupported
                    ? 'Speech recognition is unavailable in this browser. Type your commands below — every feature still works!'
                    : micError}
                </p>
              </div>
            )}

            {/* Conversation History */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const taskItems = msg.taskPreviewIds
                  ? state.tasks.filter((t) => msg.taskPreviewIds?.includes(t.id))
                  : [];

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        isUser
                          ? 'bg-[#456BFF] text-white rounded-br-md'
                          : 'bg-slate-100 dark:bg-[#161F3B] text-slate-800 dark:text-slate-100 rounded-bl-md border border-slate-200/70 dark:border-slate-700/60'
                      }`}
                    >
                      <p>{msg.text}</p>
                      {isUser && msg.recognizedVia === 'voice' && (
                        <p className="mt-1 text-[10px] text-white/75 flex items-center gap-1 justify-end">
                          <Mic className="w-2.5 h-2.5" />
                          Voice recognized
                        </p>
                      )}
                    </div>

                    {/* Smart Study Planner Timetable Review Card */}
                    {msg.schedulePreview && msg.schedulePreview.length > 0 && (
                      <div className="mt-2.5 w-full rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#121931] p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                            <CalendarDays className="w-3.5 h-3.5 text-[#456BFF] dark:text-[#38BDF8]" />
                            Proposed Revision Plan
                          </span>
                          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {msg.pendingAction?.date}
                          </span>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-56 overflow-y-auto pr-1">
                          {msg.schedulePreview.map((slot, idx) => (
                            <div
                              key={`${slot.startTime}-${idx}`}
                              className={`py-2 flex items-center justify-between gap-2 text-xs ${
                                slot.isBreak ? 'text-slate-400 dark:text-slate-500 italic' : 'text-slate-800 dark:text-slate-100'
                              }`}
                            >
                              <div className="min-w-0">
                                <p className={`truncate ${slot.isBreak ? '' : 'font-medium'}`}>
                                  {slot.title}
                                </p>
                                {slot.isDifficult && (
                                  <p className="text-[11px] text-[#456BFF] dark:text-[#38BDF8]">
                                    Priority focus · extra time allocated
                                  </p>
                                )}
                              </div>
                              <span className="font-mono tabular-nums shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
                                {slot.startTime}–{slot.endTime}
                              </span>
                            </div>
                          ))}
                        </div>

                        {msg.actionStatus === 'pending' && msg.pendingAction ? (
                          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
                            {msg.pendingAction.hasExistingOnDate ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleConfirmAction(msg, 'append')}
                                  className="flex-1 py-2 px-3 rounded-xl bg-[#456BFF] hover:bg-[#3558EE] text-white text-xs font-medium transition-colors"
                                >
                                  Add to Existing
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleConfirmAction(msg, 'replace')}
                                  className="py-2 px-3 rounded-xl border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 text-xs font-medium transition-colors"
                                >
                                  Replace Date
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleConfirmAction(msg, 'confirm')}
                                className="flex-1 py-2 px-3 rounded-xl bg-[#456BFF] hover:bg-[#3558EE] text-white text-xs font-medium transition-colors"
                              >
                                Confirm &amp; Save Plan
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleCancelAction(msg)}
                              className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <p className="pt-1.5 border-t border-slate-100 dark:border-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {msg.actionStatus === 'cancelled'
                              ? 'Cancelled — nothing saved.'
                              : msg.actionStatus === 'replaced'
                              ? 'Saved — replaced previous blocks on that date.'
                              : 'Saved to your Study Planner.'}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Delete Task Safety Confirmation Card */}
                    {msg.pendingAction?.type === 'delete_task' && (
                      <div className="mt-2.5 w-full rounded-xl border border-rose-200/80 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/25 p-3">
                        <p className="text-xs text-rose-800 dark:text-rose-200 font-medium">
                          Confirm deletion: &ldquo;{msg.pendingAction.taskTitle}&rdquo;
                        </p>
                        {msg.actionStatus === 'pending' ? (
                          <div className="mt-2.5 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleConfirmAction(msg, 'confirm')}
                              className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium transition-colors"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCancelAction(msg)}
                              className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#121931] text-slate-700 dark:text-slate-200 text-xs font-medium"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {msg.actionStatus === 'confirmed' ? 'Task deleted.' : 'Cancelled — task kept safe.'}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Inline Pending Tasks Preview */}
                    {taskItems.length > 0 && (
                      <div className="mt-2.5 w-full rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#121931] divide-y divide-slate-100 dark:divide-slate-800">
                        {taskItems.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => toggleTaskComplete(t.id)}
                            className="w-full px-3.5 py-2.5 flex items-start gap-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors first:rounded-t-2xl last:rounded-b-2xl"
                          >
                            <span
                              className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                                t.completed
                                  ? 'bg-[#456BFF] text-white'
                                  : 'border border-slate-300 dark:border-slate-600'
                              }`}
                            >
                              {t.completed && <Check className="w-2.5 h-2.5" />}
                            </span>
                            <div className="min-w-0">
                              <p
                                className={`text-xs font-medium truncate ${
                                  t.completed ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-100'
                                }`}
                              >
                                {t.title}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                {t.subject} · {t.priority} · Due {t.deadline}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Optional Route Action Link + Replay Speech */}
                    {!isUser && (
                      <div className="mt-1.5 flex items-center gap-3">
                        {synthesisSupported && (
                          <button
                            type="button"
                            onClick={() => speakReply(msg.text, msg.language ?? 'en')}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                          >
                            <Volume2 className="w-3 h-3" />
                            Listen
                          </button>
                        )}
                        {msg.routeLink && (
                          <button
                            type="button"
                            onClick={() => navigate(msg.routeLink!.path)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#456BFF] dark:text-[#38BDF8] hover:underline"
                          >
                            {msg.routeLink.label}
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}
                  </motion.div>
                );
              })}

              {/* Recognized Speech Review Card (for important commands) */}
              {pendingTranscriptReview && (
                <div className="rounded-2xl border border-[#456BFF]/30 bg-[#456BFF]/5 dark:bg-[#456BFF]/10 p-3.5 space-y-2.5">
                  <p className="text-[11px] font-medium text-[#456BFF] dark:text-[#38BDF8]">
                    Heard your voice command — confirm before running:
                  </p>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    &ldquo;{pendingTranscriptReview.text}&rdquo;
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => executeCommand(pendingTranscriptReview.text, pendingTranscriptReview.via)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#456BFF] hover:bg-[#3558EE] text-white text-xs font-medium"
                    >
                      Run Command
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingTranscriptReview(null)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Live Interim Speech Transcript Bubble */}
              {isListening && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-end"
                >
                  <div className="max-w-[88%] rounded-2xl rounded-br-md px-4 py-2.5 border border-[#456BFF]/40 bg-[#456BFF]/10 text-sm text-slate-800 dark:text-slate-100">
                    <p>{interimTranscript || 'Listening… speak naturally'}</p>
                    <button
                      type="button"
                      onClick={stopListening}
                      className="mt-1.5 text-[11px] font-medium text-[#456BFF] dark:text-[#38BDF8] hover:underline"
                    >
                      Stop listening
                    </button>
                  </div>
                </motion.div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Quick Prompt Suggestions (when chat is short) */}
            {messages.length <= 2 && !isListening && (
              <div className="px-4 pb-2 flex gap-2 overflow-x-auto no-scrollbar shrink-0">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => executeCommand(prompt, 'text')}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#121931] hover:border-[#456BFF] text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {/* Composer & Push-to-Talk Microphone Bar */}
            <div className="p-4 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0E1529] shrink-0 space-y-2.5">
              <div className="flex items-center gap-2">
                <form onSubmit={handleTextSubmit} className="flex-1 flex items-center gap-2">
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Type a command or press mic to speak…"
                    className="flex-1 min-w-0 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#456BFF]/40"
                  />
                  <button
                    type="submit"
                    disabled={!textInput.trim()}
                    aria-label="Send command"
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>

                {/* Push-to-Talk Animated Microphone Button */}
                <div className="relative shrink-0">
                  {isListening && (
                    <motion.span
                      initial={{ scale: 0.9, opacity: 0.7 }}
                      animate={{ scale: 1.65, opacity: 0 }}
                      transition={{ duration: 1.1, repeat: Infinity, ease: 'easeOut' }}
                      className="absolute inset-0 rounded-xl bg-[#456BFF]/45 pointer-events-none"
                    />
                  )}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.93 }}
                    onClick={handleMicButtonClick}
                    disabled={!recognitionSupported}
                    aria-label={isListening ? 'Stop listening' : 'Start push-to-talk voice input'}
                    title={isListening ? 'Stop listening' : 'Push to talk'}
                    className={`relative w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-md transition-colors disabled:opacity-40 ${
                      isListening
                        ? 'bg-rose-600 hover:bg-rose-700'
                        : 'bg-[#456BFF] hover:bg-[#3558EE]'
                    }`}
                  >
                    {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </motion.button>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                <span>
                  {isListening
                    ? 'Listening via browser Speech API · tap mic to stop'
                    : 'Push-to-talk · stays private in your browser'}
                </span>
                {isSpeaking && (
                  <button
                    type="button"
                    onClick={handleStopSpeaking}
                    className="font-medium text-rose-500 hover:underline"
                  >
                    Stop speaking
                  </button>
                )}
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
