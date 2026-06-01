import { motion } from 'framer-motion';
import type { Player } from '@/src/lib/types.ts';

interface Props {
  winner: Player;
  winType: 'normal' | 'gammon' | 'backgammon';
  matchScore: { white: number; black: number };
  onPlayAgain: () => void;
  onMenu: () => void;
}

const WIN_LABELS = {
  normal: { label: 'Victory', points: 1 },
  gammon: { label: 'Gammon!', points: 2 },
  backgammon: { label: 'Backgammon!', points: 3 },
};

export function WinScreen({ winner, winType, matchScore, onPlayAgain, onMenu }: Props) {
  const { label, points } = WIN_LABELS[winType];
  const isWhite = winner === 'white';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}
    >
      <motion.div
        initial={{ scale: 0.8, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="text-center px-12 py-10 rounded-xl relative"
        style={{
          background: 'linear-gradient(135deg, #1a1208, #0d0904)',
          border: '1px solid rgba(180,140,60,0.4)',
          boxShadow: '0 0 80px rgba(0,0,0,0.9), 0 0 40px rgba(180,140,60,0.2)',
        }}
      >
        {/* Winner checker */}
        <motion.div
          className="w-16 h-16 rounded-full mx-auto mb-6"
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ repeat: Infinity, duration: 3 }}
          style={{
            background: isWhite
              ? 'radial-gradient(circle at 35% 35%, #f5f5f0, #b8b0a0)'
              : 'radial-gradient(circle at 35% 35%, #3a2a1a, #0d0804)',
            boxShadow: `0 0 40px ${isWhite ? 'rgba(255,255,255,0.4)' : 'rgba(180,140,60,0.4)'}`,
            border: isWhite ? '2px solid rgba(255,255,255,0.5)' : '2px solid rgba(255,255,255,0.1)',
          }}
        />

        <div className="text-amber-400/50 text-sm font-['Inter'] uppercase tracking-[0.3em] mb-2">{label}</div>
        <h2 className="font-['Cinzel'] text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-amber-200 to-amber-600 mb-2 capitalize">
          {winner} wins
        </h2>
        <div className="text-amber-500/60 text-sm font-['Inter'] mb-2">
          +{points} {points === 1 ? 'point' : 'points'}
        </div>

        <div className="h-px bg-gradient-to-r from-transparent via-amber-600/30 to-transparent my-6" />

        {/* Match score */}
        <div className="flex justify-center gap-8 mb-8">
          {(['white', 'black'] as Player[]).map(p => (
            <div key={p} className="text-center">
              <div className="text-white/30 text-xs font-['Inter'] uppercase tracking-wider mb-1">{p}</div>
              <div className={`font-['Cinzel'] text-2xl font-bold ${p === winner ? 'text-amber-400' : 'text-white/40'}`}>
                {matchScore[p]}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-3 justify-center">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onPlayAgain}
            className="px-8 py-3 rounded font-['Cinzel'] text-sm tracking-[0.15em] uppercase font-semibold text-amber-950 bg-gradient-to-b from-amber-400 to-amber-600 shadow-[0_0_20px_rgba(245,158,11,0.4)]"
          >
            Play Again
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onMenu}
            className="px-6 py-3 rounded border border-white/15 text-white/50 text-sm font-['Inter'] tracking-wide hover:border-white/30 hover:text-white/70 transition-colors"
          >
            Menu
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
