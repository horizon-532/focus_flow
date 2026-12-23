import type { VoiceLanguageMode } from '../types/focusflow';

export interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

export interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

export interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

export interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

export interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
  message?: string;
}

export interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: ((ev: Event) => void) | null;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: ((ev: Event) => void) | null;
}

export type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

let activeSpeechId = 0;
let pendingSpeakTimer: number | null = null;

export function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return Boolean(getSpeechRecognitionCtor());
}

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function getRecognitionLangCode(mode: VoiceLanguageMode): string {
  if (mode === 'pa-IN') return 'pa-IN';
  if (mode === 'en-US') return 'en-US';
  return 'en-IN';
}

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported()) return [];
  try {
    return window.speechSynthesis.getVoices() || [];
  } catch {
    return [];
  }
}

const NOVELTY_OR_ROBOTIC_VOICE_RE =
  /espeak|festival|compact|bad news|bells|boing|bubbles|cellos|deranged|good news|hysterical|pipe organ|trinoids|whisper|zarvox|albert|fred|bahh|jester|organ|superstar|wobble/i;

const NEURAL_HIGH_QUALITY_RE = /natural|neural|online|enhanced|premium|wavenet/i;
const GOOGLE_VOICE_RE = /\bgoogle\b/i;
const CURATED_NATURAL_NAMES_RE =
  /\b(samantha|ava|allison|aria|jenny|michelle|libby|sonia|neerja|prabhat|serena|karen|moira|tessa|daniel|oliver|veena|rishi|zira|heera|kate|susan|emma|guy|ryan)\b/i;

function scoreVoice(voice: SpeechSynthesisVoice, preferredLangMode: VoiceLanguageMode): number {
  const name = voice.name || '';
  const lang = (voice.lang || '').toLowerCase();

  // Strictly only score voices that handle English / Latin text clearly
  if (!/^en(-|$)/i.test(lang)) {
    return -500;
  }

  let score = 0;

  if (NOVELTY_OR_ROBOTIC_VOICE_RE.test(name)) {
    score -= 220;
  }

  // Strongly reward neural/natural/online voices — far clearer than local fallback voices
  if (NEURAL_HIGH_QUALITY_RE.test(name)) {
    score += 120;
  }

  if (GOOGLE_VOICE_RE.test(name)) {
    score += 85;
  }

  if (CURATED_NATURAL_NAMES_RE.test(name)) {
    score += 45;
  }

  if (!voice.localService) {
    score += 30;
  }

  // Accent preference tuned for clarity across English & Romanized Punglish
  if (preferredLangMode === 'en-US') {
    if (lang.startsWith('en-us')) score += 35;
    else if (lang.startsWith('en-gb')) score += 25;
    else if (lang.startsWith('en-in')) score += 20;
  } else {
    // Google UK/US English and Microsoft Neerja Online (en-IN) tend to be the clearest for Punglish
    if (lang.startsWith('en-in') && (NEURAL_HIGH_QUALITY_RE.test(name) || GOOGLE_VOICE_RE.test(name))) {
      score += 42;
    } else if (lang.startsWith('en-gb') && (GOOGLE_VOICE_RE.test(name) || NEURAL_HIGH_QUALITY_RE.test(name))) {
      score += 38;
    } else if (lang.startsWith('en-us') && (GOOGLE_VOICE_RE.test(name) || NEURAL_HIGH_QUALITY_RE.test(name))) {
      score += 36;
    } else if (lang.startsWith('en-in')) {
      score += 14;
    } else if (lang.startsWith('en-gb')) {
      score += 20;
    } else if (lang.startsWith('en-us')) {
      score += 22;
    } else {
      score += 8;
    }
  }

  // Avoid duplicate generic names like "English United States" scoring higher than named voices
  if (/^english\b/i.test(name) && !GOOGLE_VOICE_RE.test(name) && !NEURAL_HIGH_QUALITY_RE.test(name)) {
    score -= 10;
  }

  return score;
}

export function getRankedVoices(
  voices: SpeechSynthesisVoice[],
  langMode: VoiceLanguageMode = 'en-IN'
): SpeechSynthesisVoice[] {
  const seen = new Set<string>();
  const deduped: SpeechSynthesisVoice[] = [];

  for (const voice of voices) {
    const lang = (voice.lang || '').toLowerCase();
    // Keep English voices only in the auto-ranked list so Latin text is never read by Hindi/Punjabi script engines
    if (!/^en(-|$)/i.test(lang)) continue;
    if (NOVELTY_OR_ROBOTIC_VOICE_RE.test(voice.name || '')) continue;

    const dedupeKey = `${voice.name}|${lang}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    deduped.push(voice);
  }

  return deduped.sort((a, b) => scoreVoice(b, langMode) - scoreVoice(a, langMode));
}

export function getVoiceQualityLabel(voice: SpeechSynthesisVoice): string {
  const name = voice.name || '';
  if (NEURAL_HIGH_QUALITY_RE.test(name)) return 'Natural';
  if (GOOGLE_VOICE_RE.test(name)) return 'Google';
  if (!voice.localService) return 'HD';
  return 'Standard';
}

export function pickFriendlyVoice(
  voices: SpeechSynthesisVoice[],
  preferredName: string,
  langMode: VoiceLanguageMode
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  // Respect explicit user choice if it still exists
  if (preferredName) {
    const exact = voices.find((v) => v.name === preferredName && /^en(-|$)/i.test(v.lang || ''));
    if (exact) return exact;
  }

  const ranked = getRankedVoices(voices, langMode);
  if (ranked.length > 0) return ranked[0];

  // Final fallback: any English voice, then first available
  return voices.find((v) => /^en/i.test(v.lang || '')) ?? voices[0];
}

// Smooths common punctuation & Romanized Punglish words so English neural voices pronounce them naturally
export function prepareTextForSpeech(rawText: string): string {
  let text = rawText
    .replace(/\*\*/g, '')
    .replace(/[“”"]/g, '')
    .replace(/·/g, ', ')
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\n+/g, '. ')
    .replace(/\s*\/\s*/g, ' or ')
    .replace(/\(([^)]*)\)/g, ', $1, ')
    .replace(/\s+/g, ' ')
    .trim();

  const punglishPronunciation: Array<[RegExp, string]> = [
    [/\bajj\b/gi, 'aaj'],
    [/\bkinne\b/gi, 'kinnay'],
    [/\bkinna\b/gi, 'kinnaa'],
    [/\bghante\b/gi, 'ghantay'],
    [/\bpehlan\b/gi, 'pehlaa'],
    [/\brakhangi\b/gi, 'rakhaangi'],
    [/\bkarangi\b/gi, 'karaangi'],
    [/\bdevan\b/gi, 'dayvaa'],
    [/\bpadheya\b/gi, 'parr-eya'],
    [/\bbadiya\b/gi, 'badi-yaa'],
    [/\btusi\b/gi, 'toosi'],
    [/\bshabash\b/gi, 'shaa-baash'],
    [/\bsat sri akal\b/gi, 'sat sree akaal'],
    [/\bbanade\b/gi, 'banaa day'],
    [/\bbana de\b/gi, 'banaa day'],
    [/\bkar de\b/gi, 'kar day'],
    [/\bkarde\b/gi, 'kar day'],
    [/\bdikhao\b/gi, 'dikhaa-o'],
    [/\bvekhao\b/gi, 'vay-khaa-o'],
    [/\bmin\b/gi, 'minutes'],
    [/\bhrs\b/gi, 'hours'],
  ];

  for (const [pattern, replacement] of punglishPronunciation) {
    text = text.replace(pattern, replacement);
  }

  // Tidy repeated punctuation
  text = text.replace(/,\s*,+/g, ', ').replace(/\.\s*\.+/g, '. ').replace(/,\s*\./g, '. ').trim();
  return text;
}

function splitIntoSpeakableChunks(text: string, maxLen = 170): string[] {
  const sentences = text.match(/[^.!?]+[.!?]*/g) ?? [text];
  const chunks: string[] = [];
  let current = '';

  for (const rawSentence of sentences) {
    const sentence = rawSentence.trim();
    if (!sentence) continue;
    if ((current + ' ' + sentence).trim().length <= maxLen) {
      current = (current + ' ' + sentence).trim();
    } else {
      if (current) chunks.push(current);
      current = sentence;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export interface SpeakOptions {
  text: string;
  rate?: number;
  pitch?: number;
  langMode?: VoiceLanguageMode;
  voiceName?: string;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

export function stopSpeaking(): void {
  activeSpeechId += 1;
  if (pendingSpeakTimer !== null) {
    window.clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech cancel errors
  }
}

export function speakText(options: SpeakOptions): void {
  if (!isSpeechSynthesisSupported()) {
    options.onEnd?.();
    return;
  }

  const cleaned = prepareTextForSpeech(options.text);
  if (!cleaned) {
    options.onEnd?.();
    return;
  }

  // Cancel any previous utterance cleanly before scheduling the next one
  stopSpeaking();
  const speechId = activeSpeechId;

  // Small delay prevents Chromium from clipping the opening syllable after cancel()
  pendingSpeakTimer = window.setTimeout(() => {
    pendingSpeakTimer = null;
    if (speechId !== activeSpeechId) return;

    try {
      const voices = getAvailableVoices();
      const chosen = pickFriendlyVoice(voices, options.voiceName ?? '', options.langMode ?? 'en-IN');
      const chunks = splitIntoSpeakableChunks(cleaned);
      const safeRate = Math.min(1.25, Math.max(0.75, options.rate ?? 0.94));
      const safePitch = Math.min(1.1, Math.max(0.9, options.pitch ?? 1.0));

      let index = 0;

      const speakNextChunk = () => {
        if (speechId !== activeSpeechId) return;
        if (index >= chunks.length) {
          options.onEnd?.();
          return;
        }

        const utterance = new SpeechSynthesisUtterance(chunks[index]);
        if (chosen) {
          utterance.voice = chosen;
          utterance.lang = chosen.lang;
        } else {
          utterance.lang = 'en-US';
        }
        utterance.rate = safeRate;
        utterance.pitch = safePitch;
        utterance.volume = 1;

        if (index === 0) {
          utterance.onstart = () => {
            if (speechId === activeSpeechId) options.onStart?.();
          };
        }

        utterance.onend = () => {
          if (speechId !== activeSpeechId) return;
          index += 1;
          speakNextChunk();
        };

        utterance.onerror = () => {
          if (speechId === activeSpeechId) options.onEnd?.();
        };

        window.speechSynthesis.speak(utterance);
      };

      speakNextChunk();
    } catch {
      if (speechId === activeSpeechId) {
        options.onError?.();
        options.onEnd?.();
      }
    }
  }, 60);
}

export function mapSpeechErrorMessage(errorCode: string): string {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone permission was denied. Allow mic access in your browser bar or type your command below.';
    case 'audio-capture':
      return 'No microphone was found on this device. You can still type your command below.';
    case 'no-speech':
      return "I didn't catch anything. Press the mic button again and speak clearly, or type your request.";
    case 'network':
      return 'Voice recognition hit a network issue in your browser. Please retry or use text input.';
    case 'aborted':
      return '';
    default:
      return 'Could not complete voice capture. You can retry with the mic button or type below.';
  }
}
