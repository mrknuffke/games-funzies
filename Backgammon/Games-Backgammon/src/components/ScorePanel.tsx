import { motion } from 'framer-motion';
import { Dice } from './Dice.tsx';
import type { DiceState, GamePhase, Player } from '@/src/lib/types.ts';

interface Props {
  currentPlayer: Player;
  phase: GamePhase;
  dice: DiceState;
  pipCounts: { white: number; black: number };
  matchScore: { white: number; black: number };
  onRoll: () => void;
  onEndTurn: () => void;
  gameMode: string;
  hasMovesRemaining: boolean;
}

export function ScorePanel({
  currentPlayer,
  phase,
  dice,
  pipCounts,
  matchScore,
  onRoll,
  onEndTurn,
  gameMode,
  hasMovesRemaining,
}: Props) {
  const isDoubles = dice.rolled && dice.values[0] === dice.values[1];
  const canRoll = phase === 'rolling';
  const canEndTurn = phase === 'moving' && dice.rolled && !hasMovesRemaining;

  return (
    <div className="flex items-center justify-between gap-6 px-2 py-3">
      {/* White score */}
      <PlayerInfo player="white" pipCount={pipCounts.white} matchScore={matchScore.white} isCurrent={currentPlayer === 'white'} />

      {/* Center: dice + action */}
      <div className="flex flex-col items-center gap-3 min-w-[180px]">
        {/* Turn indicator */}
        <div className="flex items-center gap-2">
          <motion.div
            className="w-2 h-2 rounded-full"
            style={{
              background: currentPlayer === 'white'
                ? 'radial-gradient(circle, #f5f5f0, #b8b0a0)'
                : 'radial-gradient(circle, #3a2a1a, #0d0804)',
              border: currentPlayer === 'white' ? '1px solid rgba(255,255,255,0.5)' : '1px solid rgba(255,255,255,0.1)',
              boxShadow: `0 0 8px ${currentPlayer === 'white' ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.1)'}`,
            }}
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
          />
          <span className="text-white/50 text-xs font-['Inter'] uppercase tracking-widest">
            {currentPlayer}'s turn
          </span>
        </div>

        {/* Dice */}
        {dice.rolled && (
          <Dice dice={dice} isDoubles={isDoubles} />
        )}

        {/* Action button */}
        {canRoll && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRoll}
            className="px-6 py-2 rounded font-['Cinzel'] text-sm tracking-[0.15em] uppercase font-semibold text-amber-950 bg-gradient-to-b from-amber-400 to-amber-600 shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:shadow-[0_0_35px_rgba(245,158,11,0.6)] transition-shadow"
          >
            Roll
          </motion.button>
        )}

        {canEndTurn && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onEndTurn}
            className="px-5 py-2 rounded border border-amber-500/40 text-amber-400 text-sm font-['Inter'] tracking-wide hover:bg-amber-500/10 transition-colors"
          >
            End Turn
          </motion.button>
        )}

        {phase === 'moving' && hasMovesRemaining && (
          <p className="text-white/30 text-xs font-['Inter']">Select a checker</p>
        )}
      </div>

      {/* Black score */}
      <PlayerInfo player="black" pipCount={pipCounts.black} matchScore={matchScore.black} isCurrent={currentPlayer === 'black'} />
    </div>
  );
}

function PlayerInfo({ player, pipCount, matchScore, isCurrent }: {
  player: Player;
  pipCount: number;
  matchScore: number;
  isCurrent: boolean;
}) {
  const isWhite = player === 'white';

  return (
    <motion.div
      className="flex flex-col items-center gap-1.5 min-w-[80px]"
      animate={{ opacity: isCurrent ? 1 : 0.4 }}
    >
      {/* Checker icon */}
      <div
        className="w-8 h-8 rounded-full"
        style={{
          background: isWhite
            ? 'radial-gradient(circle at 35% 35%, #f5f5f0, #b8b0a0)'
            : 'radial-gradient(circle at 35% 35%, #3a2a1a, #0d0804)',
          boxShadow: isCurrent
            ? `0 0 16px ${isWhite ? 'rgba(255,255,255,0.5)' : 'rgba(255,200,100,0.3)'}`
            : 'none',
          border: isWhite ? '1px solid rgba(255,255,255,0.4)' : '1px solid rgba(255,255,255,0.1)',
        }}
      />
      <span className="text-white/60 text-xs font-['Inter'] capitalize">{player}</span>
      <span className="text-amber-400/70 text-xs font-['Inter']">{pipCount} pips</span>
      {matchScore > 0 && (
        <span className="text-amber-300 text-xs font-bold font-['Inter']">{matchScore} pts</span>
      )}
    </motion.div>
  );
}
