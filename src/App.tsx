import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Globe, 
  ArrowRight, 
  Sparkles, 
  Volume2, 
  History, 
  Trash2, 
  Languages, 
  MessageSquareCode, 
  Copy, 
  Check, 
  Search,
  BookOpen,
  Info
} from "lucide-react";
import { TranslationResult, TranslationHistoryItem } from "./types";
import AudioPlayer from "./components/AudioPlayer";

// Predefined recommended standard travel/business expressions in Korean
const SAMPLE_CHIPS = [
  { label: "🍽️ 메뉴 추천 및 요청", text: "식당에서 가장 인기 있는 추천 메뉴가 무엇인가요? 매운 음식을 잘 못 먹으니 덜 맵게 해주세요." },
  { label: "🗺️ 길 찾기", text: "실례합니다, 지하철이나 버스를 타기 위해 가장 가까운 대중교통 승강장으로 가는 길을 가르쳐 주실 수 있나요?" },
  { label: "💖 감사 인사", text: "오늘 많이 배려해 주시고 도와주셔서 진심으로 고맙습니다. 다음에도 좋은 인연으로 또 만나고 싶네요!" },
  { label: "🚨 긴급 상황", text: "죄송하지만 가방과 지갑을 잃어버려서 곤란한 상태입니다. 인근 파출소나 경찰서가 어디인지 신속히 알려주실 수 있나요?" }
];

export default function App() {
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [history, setHistory] = useState<TranslationHistoryItem[]>([]);
  const [wholeCopySuccess, setWholeCopySuccess] = useState(false);

  // Load translation history on mount
  useEffect(() => {
    const cachedHistory = localStorage.getItem("translator_history");
    if (cachedHistory) {
      try {
        setHistory(JSON.parse(cachedHistory));
      } catch (e) {
        console.error("Failed to parse cached history", e);
      }
    }
  }, []);

  // Sync history with localStorage
  const saveHistory = (newHistory: TranslationHistoryItem[]) => {
    setHistory(newHistory);
    localStorage.setItem("translator_history", JSON.stringify(newHistory));
  };

  const handleTranslate = async (textToTranslate: string) => {
    const trimmed = textToTranslate.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });

      if (!response.ok) {
        throw new Error("서버와의 번역 통신에 실패했습니다.");
      }

      const data: TranslationResult = await response.json();
      setResult(data);

      // Save to history
      const newItem: TranslationHistoryItem = {
        id: Date.now().toString(),
        koreanText: trimmed,
        translations: data,
        timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }),
      };
      saveHistory([newItem, ...history.slice(0, 19)]); // Keep last 20 items

    } catch (err: any) {
      console.error(err);
      setError(err?.message || "번역 중 에러가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleTranslate(inputText);
  };

  const selectChip = (text: string) => {
    setInputText(text);
    handleTranslate(text);
  };

  const deleteHistoryItem = (id: string) => {
    const filtered = history.filter(item => item.id !== id);
    saveHistory(filtered);
  };

  const clearAllHistory = () => {
    if (window.confirm("모든 번역 기록을 정말로 지우시겠습니까?")) {
      saveHistory([]);
    }
  };

  const handleCopyAll = async () => {
    if (!result) return;
    const formattedText = `[번역 결과]
영어: ${result.english} (음성 포함)
일본어: ${result.japanese} (음성 포함)
중국어: ${result.chinese} (음성 포함)`;

    try {
      await navigator.clipboard.writeText(formattedText);
      setWholeCopySuccess(true);
      setTimeout(() => setWholeCopySuccess(false), 2000);
    } catch (err) {
      console.error("Failed to copy all translation text:", err);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b13] text-slate-100 font-sans selection:bg-indigo-500 selection:text-white flex flex-col justify-between" id="app_root">
      {/* Premium Aurora background lights */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-2/3 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container */}
      <main className="w-full max-w-5xl mx-auto px-4 md:px-6 py-8 relative z-10 flex-1">
        
        {/* Header Branding */}
        <header className="flex flex-col items-center text-center mt-4 mb-10" id="app_header">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="h-14 w-14 bg-gradient-to-tr from-indigo-500 via-purple-500 to-sky-400 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20 mb-4"
          >
            <Languages className="h-7 w-7 text-white" />
          </motion.div>
          
          <motion.h1 
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent"
          >
            3개국어 번역 및 음성 가이드
          </motion.h1>
          
          <motion.p 
            initial={{ y: -5, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xs md:text-sm text-slate-400 mt-2.5 font-sans max-w-lg leading-relaxed"
          >
            한국어를 입력하면 일상 대화에 완벽히 활용 가능한 <span className="text-indigo-400 font-medium">영어, 일본어, 중국어</span>로 번역하고, 하단의 오디오 재생 바를 통해 네이티브 발음 가이드를 청취할 수 있습니다.
          </motion.p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Panel: Inputs and Settings */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Input Box Section */}
            <section className="bg-slate-900/40 backdrop-blur-md rounded-3xl p-6 border border-slate-850 shadow-xl flex flex-col gap-5">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-semibold text-slate-300 font-mono tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                  KOREAN SOURCE INPUT
                </h3>
                <span className="text-[11px] font-mono text-slate-500 px-2 py-0.5 rounded bg-slate-950/50">
                  {inputText.length}/300자
                </span>
              </div>

              <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
                <div className="relative">
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value.slice(0, 300))}
                    placeholder="번역하고자 하는 한국어 문장을 자유롭게 입력해주세요..."
                    rows={4}
                    className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500/60 text-slate-200 placeholder-slate-600 rounded-2xl p-4 text-base focus:outline-none transition-all duration-300 resize-none shadow-inner"
                  />
                  {inputText && (
                    <button
                      type="button"
                      onClick={() => setInputText("")}
                      className="absolute right-3 bottom-3 text-xs bg-slate-800 text-slate-400 hover:text-slate-200 px-2.5 py-1 rounded-lg hover:bg-slate-700 cursor-pointer transition-all"
                    >
                      지우기
                    </button>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={loading || !inputText.trim()}
                    className={`flex-1 font-semibold py-4 px-6 rounded-2xl transition-all duration-300 flex items-center justify-center gap-2.5 shadow-lg relative overflow-hidden cursor-pointer ${
                      loading || !inputText.trim()
                        ? "bg-slate-850 text-slate-600 border border-slate-800 cursor-not-allowed"
                        : "bg-indigo-600 text-white hover:bg-indigo-500 border border-indigo-500 hover:shadow-indigo-500/20 active:scale-[0.98]"
                    }`}
                  >
                    {loading ? (
                      <>
                        <div className="h-5 w-5 border-2 border-slate-400 border-t-white rounded-full animate-spin" />
                        <span>생성형 AI 분석 & 번역 중...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-5 w-5 text-amber-300" />
                        <span>3개국어 번역 및 음성 가이드 생성</span>
                        <ArrowRight className="h-5 w-5 text-indigo-200 ml-1" />
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Recommended Chips List */}
              <div className="pt-2 border-t border-slate-800/80">
                <div className="flex items-center gap-1.5 text-xs font-mono text-slate-500 mb-2.5">
                  <BookOpen className="h-3.5 w-3.5 text-sky-400" />
                  <span>추천 회화 패턴 (클릭 시 번역 및 음성 생성)</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {SAMPLE_CHIPS.map((chip, idx) => (
                    <button
                      key={idx}
                      onClick={() => selectChip(chip.text)}
                      className="text-left py-2 px-3 bg-slate-950/40 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl border border-slate-850 hover:border-slate-700 text-xs transition duration-200 cursor-pointer flex flex-col gap-0.5 group"
                    >
                      <span className="font-semibold text-slate-400 group-hover:text-sky-400 text-[10px] transition duration-205">
                        {chip.label}
                      </span>
                      <span className="truncate w-full block">
                        {chip.text}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Translation History Section */}
            <section className="bg-slate-900/40 backdrop-blur-md rounded-3xl p-6 border border-slate-850 shadow-xl">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-semibold text-slate-300 font-mono tracking-wider flex items-center gap-2">
                  <History className="h-4 w-4 text-slate-500" />
                  RECENT WORK HISTORY
                </h3>
                {history.length > 0 && (
                  <button
                    onClick={clearAllHistory}
                    className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 transition cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>전체 삭제</span>
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <div className="py-8 text-center text-slate-600 text-xs font-mono border border-dashed border-slate-800/80 rounded-2xl bg-slate-950/20">
                  최근 기록이 비어 있습니다. 문장을 번역해 보세요.
                </div>
              ) : (
                <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="bg-slate-950/40 hover:bg-slate-950/80 p-3 rounded-xl border border-slate-900 flex justify-between items-center group transition"
                    >
                      <button
                        onClick={() => {
                          setInputText(item.koreanText);
                          setResult(item.translations);
                        }}
                        className="text-left flex-1 min-w-0 pr-4 cursor-pointer"
                        title="기록 불러오기"
                      >
                        <p className="text-xs text-slate-300 font-medium truncate">
                          {item.koreanText}
                        </p>
                        <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">
                          기록 복원 • {item.timestamp}
                        </span>
                      </button>
                      <button
                        onClick={() => deleteHistoryItem(item.id)}
                        className="p-1 px-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-500 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all cursor-pointer text-[10px] flex items-center gap-1"
                        title="Delete"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Panel: Translations and Interactive Audio Bars */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Loading state indicator */}
            {loading && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-slate-900/30 border border-slate-850 rounded-3xl p-12 flex flex-col items-center justify-center text-center gap-4 shadow-xl"
              >
                <div className="relative flex items-center justify-center">
                  <div className="animate-ping absolute inline-flex h-12 w-12 rounded-full bg-indigo-500 opacity-20"></div>
                  <div className="h-10 w-10 border-3 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin z-10" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-300">번역 정밀 파싱 진행 중...</h4>
                  <p className="text-[11px] text-slate-500 mt-1">
                    인공지능 비서가 자연스럽고 상냥한 생활 표현을 탐색 중입니다.
                  </p>
                </div>
              </motion.div>
            )}

            {/* Error banner */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-rose-500/10 border border-rose-500/30 text-rose-200 rounded-2xl p-4 text-xs font-mono flex items-start gap-2.5"
              >
                <Info className="h-4.5 w-4.5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-rose-300">오류 발생</p>
                  <p className="mt-0.5">{error}</p>
                </div>
              </motion.div>
            )}

            {/* Translation Output Cards Panel */}
            <AnimatePresence mode="wait">
              {result && !loading && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.4 }}
                  className="flex flex-col gap-4"
                >
                  {/* Results Subheader bar with copy-all */}
                  <div className="flex justify-between items-center px-1">
                    <span className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5 text-indigo-400" />
                      Active Translations (3 Languages)
                    </span>
                    <button
                      onClick={handleCopyAll}
                      className="text-xs text-slate-400 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700 py-1.5 px-3 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                    >
                      {wholeCopySuccess ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span className="text-emerald-400 font-medium">전체 복사완료</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-slate-400" />
                          <span>결과 3개전체 복사</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* English Card */}
                  <AudioPlayer
                    label="영어"
                    translationText={result.english}
                    lang="en-US"
                  />

                  {/* Japanese Card */}
                  <AudioPlayer
                    label="일본어"
                    translationText={result.japanese}
                    lang="ja-JP"
                  />

                  {/* Chinese Card */}
                  <AudioPlayer
                    label="중국어"
                    translationText={result.chinese}
                    lang="zh-CN"
                  />

                  {/* Strict Format Demonstration block required by user rules */}
                  <div className="bg-slate-950/80 rounded-2xl p-4 border border-slate-900 mt-2 text-xs">
                    <p className="text-slate-500 font-semibold mb-2 font-mono flex items-center gap-1.5">
                      <MessageSquareCode className="h-3 w-3 text-amber-400 animate-pulse" />
                      [출력 형식 확인 표준 로그]
                    </p>
                    <div className="font-mono text-slate-400 bg-black/40 rounded p-2.5 leading-relaxed overflow-x-auto text-[11px] selection:bg-indigo-500">
                      <div>영어: <span className="text-indigo-300">{result.english}</span> (음성 포함)</div>
                      <div className="mt-1">일본어: <span className="text-indigo-300">{result.japanese}</span> (음성 포함)</div>
                      <div className="mt-1">중국어: <span className="text-indigo-300">{result.chinese}</span> (음성 포함)</div>
                    </div>
                  </div>
                </motion.div>
              )}

              {!result && !loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-slate-900/10 border border-dashed border-slate-850 rounded-3xl p-16 text-center text-slate-600 flex flex-col items-center justify-center gap-3.5"
                >
                  <Globe className="h-10 w-10 text-slate-750 stroke-1" />
                  <div className="max-w-xs">
                    <h4 className="text-sm text-slate-400 font-semibold">번역 가이드 미활성화</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      왼쪽 영역에 한국어 문장을 입력하고 번역 버튼을 누르시면, 실시간 오디오 재생바를 지원하는 가이드가 생성됩니다!
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer copyright */}
      <footer className="w-full text-center border-t border-slate-950 py-6 mt-12 bg-slate-950/20 text-[11px] text-slate-600 font-mono relative z-10 select-none">
        <p>© 2026 3개국어 번역 및 음성 가이드 AI Service Hub. Powered by Gemini-3.5-Flash</p>
      </footer>
    </div>
  );
}
