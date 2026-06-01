import { useGameStore } from "../store/gameStore";
import { motion } from "framer-motion";

/**
 * Cribbage board: 3 rows of 40 holes (120) + finish = 121.
 * Two tracks per row: player (blue, top) and AI (red, bottom).
 * Uses percentage-based CSS positioning so it fills any container width.
 */

const HOLES_PER_ROW = 40;

// Y positions as % of board height
const ROW_Y = [18, 46, 74]; // center of each row
const TRACK_OFFSET = 9; // player above, AI below center

const HOLE_SIZE = 6; // px
const HOLE_SIZE_MILESTONE = 8;
const PEG_SIZE = 12;

function holeStyle(score: number, isAI: boolean) {
  const s = Math.min(score, 121);
  const rowIndex = Math.min(Math.floor((s - 1) / HOLES_PER_ROW), 2);
  const posInRow = (s - 1) % HOLES_PER_ROW;
  const xFrac = rowIndex % 2 === 0
    ? (posInRow + 0.5) / HOLES_PER_ROW
    : 1 - (posInRow + 0.5) / HOLES_PER_ROW;

  const padX = 8; // % from edges
  const x = padX + xFrac * (100 - padX * 2);
  const y = ROW_Y[rowIndex] + (isAI ? TRACK_OFFSET : -TRACK_OFFSET);

  return { left: `${x}%`, top: `${y}%` };
}

function pegStyle(score: number, isAI: boolean) {
  if (score <= 0) {
    return {
      left: "4%",
      top: `${ROW_Y[0] + (isAI ? TRACK_OFFSET : -TRACK_OFFSET)}%`,
    };
  }
  return holeStyle(score, isAI);
}

export function Board() {
  const { playerScore, aiScore } = useGameStore();

  return (
    <div className="relative w-full bg-amber-900 rounded-xl border-2 border-amber-950 shadow-xl overflow-hidden select-none"
      style={{ height: 140 }}
    >
      {/* Wood grain */}
      <div
        className="absolute inset-0 opacity-12 pointer-events-none"
        style={{
          backgroundImage:
            "repeating-linear-gradient(93deg, transparent, transparent 18px, rgba(0,0,0,0.18) 19px)",
        }}
      />

      {/* Holes */}
      {Array.from({ length: 120 }, (_, i) => {
        const score = i + 1;
        const milestone = score % 10 === 0;
        const size = milestone ? HOLE_SIZE_MILESTONE : HOLE_SIZE;

        const pStyle = holeStyle(score, false);
        const aStyle = holeStyle(score, true);
        const playerPassed = score <= playerScore;
        const aiPassed = score <= aiScore;

        return (
          <div key={score}>
            {/* Player hole */}
            <div
              className="absolute rounded-full -translate-x-1/2 -translate-y-1/2"
              style={{
                ...pStyle,
                width: size,
                height: size,
                backgroundColor: playerPassed ? "rgba(96,165,250,0.35)" : "rgba(40,20,5,0.9)",
                border: milestone ? "1.5px solid rgba(200,150,50,0.8)" : "1px solid rgba(140,90,30,0.5)",
              }}
            />
            {/* AI hole */}
            <div
              className="absolute rounded-full -translate-x-1/2 -translate-y-1/2"
              style={{
                ...aStyle,
                width: size,
                height: size,
                backgroundColor: aiPassed ? "rgba(248,113,113,0.35)" : "rgba(40,20,5,0.9)",
                border: milestone ? "1.5px solid rgba(200,150,50,0.8)" : "1px solid rgba(140,90,30,0.5)",
              }}
            />
            {/* Milestone label between tracks */}
            {milestone && (
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2 text-[8px] font-bold tabular-nums pointer-events-none"
                style={{
                  left: holeStyle(score, false).left,
                  top: `${ROW_Y[Math.min(Math.floor((score - 1) / HOLES_PER_ROW), 2)]}%`,
                  color: "rgba(220,170,70,0.7)",
                }}
              >
                {score}
              </div>
            )}
          </div>
        );
      })}

      {/* Player peg */}
      <motion.div
        className="absolute rounded-full -translate-x-1/2 -translate-y-1/2 z-20"
        style={{
          width: PEG_SIZE,
          height: PEG_SIZE,
          backgroundColor: "#60a5fa",
          border: "2px solid #dbeafe",
          boxShadow: "0 0 8px rgba(96,165,250,0.8)",
        }}
        animate={pegStyle(playerScore, false)}
        transition={{ type: "spring", stiffness: 120, damping: 18 }}
      />

      {/* AI peg */}
      <motion.div
        className="absolute rounded-full -translate-x-1/2 -translate-y-1/2 z-20"
        style={{
          width: PEG_SIZE,
          height: PEG_SIZE,
          backgroundColor: "#f87171",
          border: "2px solid #fecaca",
          boxShadow: "0 0 8px rgba(248,113,113,0.8)",
        }}
        animate={pegStyle(aiScore, true)}
        transition={{ type: "spring", stiffness: 120, damping: 18 }}
      />

      {/* Score overlay */}
      <div className="absolute inset-0 flex items-end justify-between pointer-events-none px-3 pb-1.5">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-400 inline-block" />
          <span className="text-xs font-black text-blue-200 tabular-nums">You: {playerScore}</span>
        </div>

        <span className="text-[9px] font-bold text-amber-700/50 uppercase tracking-widest">
          First to 121
        </span>

        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-red-200 tabular-nums">AI: {aiScore}</span>
          <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block" />
        </div>
      </div>
    </div>
  );
}
