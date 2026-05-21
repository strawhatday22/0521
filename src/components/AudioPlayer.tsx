import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, Pause, RotateCcw, Volume2, Settings, ListPlus, Check, Sparkles, Sliders } from "lucide-react";

interface AudioPlayerProps {
  label: "영어" | "일본어" | "중국어";
  translationText: string;
  lang: string; // e.g., 'en-US', 'ja-JP', 'zh-CN'
}

export default function AudioPlayer({ label, translationText, lang }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [rate, setRate] = useState(1.0); // Speed: 0.5 to 2.0
  const [pitch, setPitch] = useState(1.0); // Pitch
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>("");
  const [showConfig, setShowConfig] = useState(false);
  const [copied, setCopied] = useState(false);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Load voices compatible with this player's language
  useEffect(() => {
    const loadVoices = () => {
      const allVoices = window.speechSynthesis.getVoices();
      const langPrefix = lang.split("-")[0];
      const matched = allVoices.filter(v => v.lang.toLowerCase().startsWith(langPrefix));
      setAvailableVoices(matched);
      if (matched.length > 0) {
        // Try to pick a polite or high-quality default, otherwise the first
        const defaultVoice = matched.find(v => v.default) || matched[0];
        setSelectedVoiceName(defaultVoice.name);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [lang]);

  // Clean up any synthesis on unmount
  useEffect(() => {
    return () => {
      stopPlaying();
    };
  }, []);

  const handlePlayPause = () => {
    if (isPlaying) {
      stopPlaying();
    } else {
      startPlaying();
    }
  };

  const startPlaying = () => {
    // Stop any current synthesized speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(translationText);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = pitch;

    // Apply voice if selected
    if (selectedVoiceName) {
      const voice = availableVoices.find(v => v.name === selectedVoiceName);
      if (voice) {
        utterance.voice = voice;
      }
    }

    utterance.onstart = () => {
      setIsPlaying(true);
      setProgress(0);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setProgress(100);
    };

    utterance.onerror = (e) => {
      console.error("Speech Synthesis Error:", e);
      setIsPlaying(false);
    };

    utterance.onboundary = (event) => {
      if (translationText.length > 0) {
        // Calculate progress based on characters spoken
        const percent = Math.min(100, Math.round((event.charIndex / translationText.length) * 100));
        setProgress(percent);
      }
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const stopPlaying = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setProgress(0);
  };

  const handleReset = () => {
    stopPlaying();
    setProgress(0);
  };

  const handleCopy = async () => {
    const formattedText = `${label}: ${translationText} (음성 포함)`;
    try {
      await navigator.clipboard.writeText(formattedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-5 border border-slate-700/50 hover:border-slate-600/70 transition-all duration-300 shadow-xl relative overflow-hidden group">
      {/* Decorative accent highlight */}
      <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-indigo-500 via-sky-500 to-emerald-500 rounded-l" />

      <div className="flex flex-col gap-4">
        {/* Top Header Row of Translation Card */}
        <div className="flex justify-between items-start pl-2">
          <div>
            <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 font-medium tracking-larger uppercase">
              {label} Translation
            </span>
            <h4 className="text-sm text-slate-400 mt-1 font-mono uppercase tracking-widest flex items-center gap-1.5">
              <span>{label}: {translationText}</span>
              <span className="text-emerald-400 text-[10px] font-semibold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                (음성 포함)
              </span>
            </h4>
          </div>
          <div className="flex gap-1">
            <button
              onClick={handleCopy}
              className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer relative"
              title="Copy formatted translation"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span className="absolute -top-8 left-1/2 -translate-x-1/2 text-[10px] bg-emerald-500 text-neutral-900 px-2 py-0.5 rounded font-sans font-medium whitespace-nowrap">
                    복사완료!
                  </span>
                </>
              ) : (
                <ListPlus className="h-4 w-4" />
              )}
            </button>
            <button
              onClick={() => setShowConfig(!showConfig)}
              className={`p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 transition-all cursor-pointer ${showConfig ? "text-sky-400 bg-slate-700" : "text-slate-300 hover:text-white"}`}
              title="Voice Settings"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Translation Speech Bubble */}
        <div className="bg-slate-950/60 rounded-xl p-4 border border-slate-800/80 transition-all min-h-16 flex flex-col justify-center">
          <p className="text-lg font-semibold text-slate-100 leading-relaxed font-sans select-all selection:bg-indigo-500 selection:text-white">
            {translationText}
          </p>
        </div>

        {/* Custom Speech Synthesis Voice Settings Drawer */}
        <AnimatePresence>
          {showConfig && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden bg-slate-950/40 rounded-xl p-3 border border-slate-800 flex flex-col gap-3 text-xs"
            >
              <div className="flex items-center gap-1.5 text-slate-300 font-medium">
                <Sliders className="w-3.5 h-3.5 text-sky-400" />
                <span>음성 세부 설정</span>
              </div>
              {/* Voice selector */}
              {availableVoices.length > 0 && (
                <div className="flex flex-col gap-1">
                  <label className="text-slate-400">음성 종류 선택 ({availableVoices.length}개 발견)</label>
                  <select
                    className="bg-slate-900 border border-slate-700 text-slate-200 rounded px-2.5 py-1.5 outline-none cursor-pointer hover:border-slate-600 transition"
                    value={selectedVoiceName}
                    onChange={(e) => {
                      setSelectedVoiceName(e.target.value);
                      if (isPlaying) {
                        stopPlaying();
                      }
                    }}
                  >
                    {availableVoices.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.name} ({v.localService ? "기기내장" : "원격"})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 pt-1">
                {/* Speed Slider */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-slate-400">
                    <span>읽기 속도</span>
                    <span className="font-mono text-sky-400">{rate.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="1.8"
                    step="0.1"
                    value={rate}
                    onChange={(e) => {
                      setRate(parseFloat(e.target.value));
                      if (isPlaying) stopPlaying();
                    }}
                    className="w-full accent-sky-450 h-1 rounded bg-slate-800 cursor-pointer"
                  />
                </div>

                {/* Pitch Slider */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-slate-400">
                    <span>목소리 톤</span>
                    <span className="font-mono text-sky-400">{pitch.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="1.5"
                    step="0.1"
                    value={pitch}
                    onChange={(e) => {
                      setPitch(parseFloat(e.target.value));
                      if (isPlaying) stopPlaying();
                    }}
                    className="w-full accent-sky-450 h-1 rounded bg-slate-800 cursor-pointer"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Audio Playback Controls & Progress Bar */}
        <div className="flex items-center gap-4 bg-slate-950/80 rounded-xl p-3 border border-slate-800 shadow-inner">
          {/* Circular Play Button & Indicators */}
          <button
            onClick={handlePlayPause}
            className={`cursor-pointer h-10 w-10 min-w-10 rounded-full flex items-center justify-center transition-all ${
              isPlaying
                ? "bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/20"
                : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-650/40"
            }`}
          >
            {isPlaying ? (
              <Pause className="h-5 w-5 fill-current" />
            ) : (
              <Play className="h-5 w-5 fill-current ml-0.5" />
            )}
          </button>

          {/* Progress Timeline & Wave animation */}
          <div className="flex-1 flex flex-col gap-1.5 min-w-0">
            {/* Waveform Visualization (Stretching height when playing) */}
            <div className="flex items-end justify-between h-4 px-1 gap-0.5 select-none">
              {Array.from({ length: 24 }).map((_, i) => {
                const animDuration = 0.5 + Math.random() * 0.5;
                const minH = isPlaying ? "h-1.5" : "h-1";
                return (
                  <motion.div
                    key={i}
                    animate={
                      isPlaying
                        ? { height: ["15%", "95%", "15%"] }
                        : { height: "15%" }
                    }
                    transition={{
                      repeat: Infinity,
                      duration: animDuration,
                      ease: "easeInOut",
                      delay: i * 0.02,
                    }}
                    className={`w-full rounded-sm ${isPlaying ? "bg-amber-400" : "bg-slate-700"} transition-colors duration-300`}
                    style={{ minHeight: "2px" }}
                  />
                );
              })}
            </div>

            {/* Custom Interactive Progress Bar */}
            <div className="relative w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <motion.div
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-500 to-sky-400 rounded-full"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.1, ease: "linear" }}
              />
            </div>

            {/* Timings / Voice Status */}
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 select-none px-0.5">
              <span className="flex items-center gap-1">
                <Volume2 className="h-3 w-3 text-emerald-400" />
                <span>{isPlaying ? "재생 중..." : "준비됨"}</span>
              </span>
              <div className="flex gap-2">
                <button
                  onClick={handleReset}
                  className="hover:text-slate-300 flex items-center gap-1 cursor-pointer"
                  title="다시 듣기 준비"
                >
                  <RotateCcw className="h-2.5 w-2.5" />
                  <span>초기화</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
