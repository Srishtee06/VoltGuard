/**
 * Selects the clearest native Hindi (hi-IN) or Indian English (en-IN) browser voice
 * and normalizes technical acronyms into natural spoken Hindi phonetics.
 */

export interface SpeechResult {
  voiceName: string | null;
  usedFallbackEnglish: boolean;
}

const PREFERRED_HI_NAMES = [
  "google हिन्दी",
  "google hindi",
  "swara",
  "lekha",
  "madhur",
  "hemant",
  "kalpana",
  "neerja",
];

const PREFERRED_EN_IN_NAMES = [
  "google uk english female",
  "google us english",
  "rishi",
  "veena",
  "samantha",
  "karen",
];

export function normalizeHindiForSpeech(raw: string): string {
  return raw
    .replace(/\bSlot\s*1\b/gi, "स्लॉट एक")
    .replace(/\bSlot\s*2\b/gi, "स्लॉट दो")
    .replace(/\bSlot\s*3\b/gi, "स्लॉट तीन")
    .replace(/\bSlot\s*4\b/gi, "स्लॉट चार")
    .replace(/\bSlot\s*5\b/gi, "स्लॉट पाँच")
    .replace(/\bSlot\s*6\b/gi, "स्लॉट छह")
    .replace(/\bSlot\s*7\b/gi, "स्लॉट सात")
    .replace(/\bSlot\s*8\b/gi, "स्लॉट आठ")
    .replace(/\bLED\b/gi, "एल ई डी")
    .replace(/\bMCB\b/gi, "एम सी बी")
    .replace(/\bHV\b/gi, "हाई वोल्टेज")
    .replace(/\bDIY\b/gi, "खुद से जांच")
    .replace(/\b54V\b/gi, "चौवन वोल्ट")
    .replace(/\b18A\b/gi, "अठारह एम्पियर")
    .replace(/\b6\s*इंच/g, "छह इंच")
    .replace(/\b5\s*मीटर/g, "पाँच मीटर")
    .replace(/\b3\b/g, "तीन")
    .replace(/—/g, ", ")
    .replace(/\|/g, ", ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function getLoadedVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve([]);
      return;
    }
    const existing = window.speechSynthesis.getVoices();
    if (existing.length > 0) {
      resolve(existing);
      return;
    }
    const timeout = window.setTimeout(() => {
      resolve(window.speechSynthesis.getVoices());
    }, 650);

    const handleVoices = () => {
      window.clearTimeout(timeout);
      window.speechSynthesis.removeEventListener("voiceschanged", handleVoices);
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.addEventListener("voiceschanged", handleVoices);
  });
}

export function pickBestVoice(
  voices: SpeechSynthesisVoice[],
  lang: "en" | "hi"
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;

  if (lang === "hi") {
    const hiVoices = voices.filter((v) => {
      const l = v.lang.toLowerCase();
      const n = v.name.toLowerCase();
      return l.startsWith("hi") || n.includes("hindi") || n.includes("हिन्दी");
    });

    if (hiVoices.length === 0) return null;

    for (const pref of PREFERRED_HI_NAMES) {
      const found = hiVoices.find((v) => v.name.toLowerCase().includes(pref));
      if (found) return found;
    }
    return hiVoices.find((v) => v.lang.toLowerCase() === "hi-in") ?? hiVoices[0];
  }

  // English (prefer natural en-IN if available)
  const enIn = voices.filter((v) => v.lang.toLowerCase() === "en-in");
  if (enIn.length > 0) return enIn[0];

  for (const pref of PREFERRED_EN_IN_NAMES) {
    const found = voices.find((v) => v.name.toLowerCase().includes(pref));
    if (found) return found;
  }
  return voices.find((v) => v.lang.toLowerCase().startsWith("en")) ?? voices[0];
}

export async function speakGuidedText(
  text: string,
  lang: "en" | "hi",
  onEnd: () => void
): Promise<SpeechResult> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    globalThis.setTimeout(onEnd, 2800);
    return { voiceName: null, usedFallbackEnglish: false };
  }

  const voices = await getLoadedVoices();
  const chosenVoice = pickBestVoice(voices, lang);

  window.speechSynthesis.cancel();

  const spoken = lang === "hi" ? normalizeHindiForSpeech(text) : text;
  const utter = new SpeechSynthesisUtterance(spoken);
  utter.lang = lang === "hi" ? "hi-IN" : "en-IN";
  utter.rate = lang === "hi" ? 0.86 : 0.94;
  utter.pitch = 1.0;
  utter.volume = 1.0;

  if (chosenVoice) {
    utter.voice = chosenVoice;
    utter.lang = chosenVoice.lang;
  }

  let finished = false;
  const done = () => {
    if (finished) return;
    finished = true;
    onEnd();
  };

  utter.onend = done;
  utter.onerror = done;

  // Delay slightly after cancel() to prevent Chrome/Safari clipping the first syllable
  window.setTimeout(() => {
    window.speechSynthesis.speak(utter);
  }, 60);

  // Safety timeout so UI never stays stuck in speaking animation
  window.setTimeout(done, Math.max(4500, spoken.length * 115));

  return {
    voiceName: chosenVoice?.name ?? null,
    usedFallbackEnglish: lang === "hi" && !chosenVoice,
  };
}
