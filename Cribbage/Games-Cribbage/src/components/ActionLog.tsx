import { useState, useRef, useEffect } from "react";
import { useGameStore } from "../store/gameStore";
import { motion, AnimatePresence } from "framer-motion";
import { askCribbageCoach, GameContext } from "../lib/gemini";
import { Send } from "lucide-react";

type EntryStyle = {
  color: string;
  dot: string;
  bg: string;
  isSeparator: boolean;
};

function classifyMessage(message: string): EntryStyle {
  const lower = message.toLowerCase();

  if (message.startsWith("💡 HINT")) {
    return {
      color: "text-amber-200 font-bold",
      dot: "bg-amber-400",
      bg: "bg-amber-950/60 border border-amber-700/40",
      isSeparator: false,
    };
  }
  if (message.startsWith("──")) {
    return { color: "text-gray-500 italic", dot: "", bg: "", isSeparator: true };
  }
  if (message.startsWith("🤔 You:")) {
    return {
      color: "text-blue-200 font-semibold",
      dot: "bg-blue-400",
      bg: "bg-blue-950/40 border border-blue-800/30",
      isSeparator: false,
    };
  }
  if (message.startsWith("🎓 Coach:")) {
    return {
      color: "text-purple-200",
      dot: "bg-purple-400",
      bg: "bg-purple-950/40 border border-purple-800/30",
      isSeparator: false,
    };
  }
  if (
    lower.includes("average expected") ||
    lower.includes("leaves the total") ||
    lower.includes("crib note") ||
    lower.includes("scores immediately") ||
    lower.includes("safe play") ||
    lower.includes("as dealer") ||
    lower.includes("as non-dealer") ||
    lower.includes("saving high-value") ||
    lower.includes("no card you hold") ||
    lower.startsWith("play ") ||
    lower.startsWith("discard ") ||
    lower.startsWith("best discard") ||
    lower.startsWith("with the total") ||
    lower.startsWith("at ")
  ) {
    return {
      color: "text-amber-100/80",
      dot: "bg-amber-600/60",
      bg: "bg-amber-950/30",
      isSeparator: false,
    };
  }
  if (lower.includes("scored") || lower.includes("score") || lower.includes("win")) {
    return { color: "text-amber-300", dot: "bg-amber-400", bg: "", isSeparator: false };
  }
  if (lower.includes("go") || lower.includes("last card")) {
    return { color: "text-blue-300", dot: "bg-blue-400", bg: "", isSeparator: false };
  }
  if (lower.includes("dealt") || lower.includes("deal") || lower.includes("discard") || lower.includes("cut") || lower.includes("starter")) {
    return { color: "text-green-300", dot: "bg-green-400", bg: "", isSeparator: false };
  }
  if (lower.includes("cannot") || lower.includes("exceed") || lower.includes("invalid")) {
    return { color: "text-red-300", dot: "bg-red-400", bg: "", isSeparator: false };
  }
  return { color: "text-gray-300", dot: "bg-gray-500", bg: "", isSeparator: false };
}

export function ActionLog() {
  const store = useGameStore();
  const log = store.actionLog;
  const addLog = store.addLog;

  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to top when new entries appear
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [log.length]);

  const handleAsk = async () => {
    const q = question.trim();
    if (!q || asking) return;

    setQuestion("");
    setAsking(true);

    addLog(`🤔 You: ${q}`);

    const ctx: GameContext = {
      phase: store.phase,
      difficulty: store.difficulty,
      playerScore: store.playerScore,
      aiScore: store.aiScore,
      dealer: store.dealer,
      playerHand: store.playerHand,
      aiHand: store.aiHand,
      crib: store.crib,
      starterCard: store.starterCard,
      peggingCards: store.peggingCards,
      peggingHistory: store.peggingHistory,
      peggingTotal: store.peggingTotal,
      peggingTurn: store.peggingTurn,
      playerGo: store.playerGo,
      aiGo: store.aiGo,
      showPhase: store.showPhase,
    };

    try {
      const answer = await askCribbageCoach(q, ctx);
      addLog(`🎓 Coach: ${answer}`);
    } catch (err: any) {
      const msg = err?.message ?? "Unknown error";
      if (msg.includes("GEMINI_API_KEY")) {
        addLog(`⚠️ ${msg}`);
      } else {
        addLog(`⚠️ Coach error: ${msg}`);
      }
    } finally {
      setAsking(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="w-64 h-full bg-[#0c1a12] text-gray-100 flex flex-col border-l border-[#1e3a28] flex-shrink-0">
      <div className="px-4 py-3 border-b border-[#1e3a28]">
        <h3 className="text-xs font-black uppercase tracking-widest text-gray-500">
          Game Log
        </h3>
      </div>

      {/* Log entries */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto flex flex-col gap-1 p-3">
        <AnimatePresence initial={false}>
          {log.map((entry) => {
            const { color, dot, bg, isSeparator } = classifyMessage(entry.message);

            if (isSeparator) {
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xs text-gray-600 px-2 py-0.5 italic"
                >
                  {entry.message}
                </motion.div>
              );
            }

            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: 16, height: 0 }}
                animate={{ opacity: 1, x: 0, height: "auto" }}
                transition={{ duration: 0.2 }}
                className={`flex items-start gap-2 py-1.5 px-2 rounded-lg transition-colors ${bg || "hover:bg-white/5"}`}
              >
                {dot && (
                  <div
                    className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${dot}`}
                  />
                )}
                <span className={`text-xs leading-relaxed ${color}`}>
                  {entry.message}
                </span>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {log.length === 0 && (
          <div className="text-gray-600 italic text-xs text-center mt-4">
            Game events will appear here.
          </div>
        )}
      </div>

      {/* Ask the Coach input */}
      <div className="border-t border-[#1e3a28] p-2">
        <div className="text-[10px] text-purple-400/70 uppercase tracking-widest font-bold mb-1.5 px-1">
          Ask the Coach
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk();
          }}
          className="flex gap-1.5"
        >
          <input
            ref={inputRef}
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={asking ? "Thinking..." : "Why keep this card?"}
            disabled={asking}
            className="flex-1 bg-[#142e20] border border-[#2d5a3d] rounded-lg px-2.5 py-1.5 text-xs text-gray-200 placeholder:text-gray-600 focus:outline-none focus:border-purple-500/50 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={asking || !question.trim()}
            className="px-2 py-1.5 bg-purple-700 hover:bg-purple-600 disabled:bg-gray-700 disabled:text-gray-500 text-white rounded-lg transition-colors flex-shrink-0"
          >
            <Send size={13} />
          </button>
        </form>
      </div>
    </div>
  );
}
