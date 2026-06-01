import { useState } from 'react';
import { motion } from 'framer-motion';
import type { Difficulty, GameMode } from '@/src/lib/types.ts';

interface Props {
  onStart: (mode: GameMode, difficulty: Difficulty) => void;
}

export function Overview({ onStart }: Props) {
  const [mode, setMode] = useState<GameMode>('vs-ai');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-8">
      {/* Background texture */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_center,_#1a1020_0%,_#0a0a0f_70%)] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 text-center max-w-lg w-full"
      >
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mb-12"
        >
          <div className="text-amber-500/30 text-6xl mb-2 select-none">⬡</div>
          <h1 className="font-['Cinzel'] text-4xl sm:text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-400 to-amber-700 tracking-wider uppercase mb-3">
            Backgammon
          </h1>
          <div className="h-px bg-gradient-to-r from-transparent via-amber-600/60 to-transparent mx-auto w-64" />
        </motion.div>

        {/* Mode selection */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          <p className="text-amber-200/50 text-xs uppercase tracking-[0.3em] mb-4 font-['Inter']">Game Mode</p>
          <div className="flex gap-3 justify-center">
            {(['vs-ai', 'two-player'] as GameMode[]).map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-6 py-3 rounded border text-sm font-['Inter'] tracking-wide transition-all duration-200 ${
                  mode === m
                    ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                    : 'border-white/10 bg-white/5 text-white/40 hover:border-white/25 hover:text-white/60'
                }`}
              >
                {m === 'vs-ai' ? 'vs Computer' : 'Two Players'}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Difficulty */}
        {mode === 'vs-ai' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-10"
          >
            <p className="text-amber-200/50 text-xs uppercase tracking-[0.3em] mb-4 font-['Inter']">Difficulty</p>
            <div className="flex gap-3 justify-center">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`px-5 py-2.5 rounded border text-sm font-['Inter'] capitalize tracking-wide transition-all duration-200 ${
                    difficulty === d
                      ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                      : 'border-white/10 bg-white/5 text-white/40 hover:border-white/25 hover:text-white/60'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Start button */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onStart(mode, difficulty)}
          className="relative px-12 py-4 rounded font-['Cinzel'] text-lg tracking-[0.2em] uppercase font-semibold text-amber-950 bg-gradient-to-b from-amber-400 to-amber-600 shadow-[0_0_30px_rgba(245,158,11,0.4)] hover:shadow-[0_0_50px_rgba(245,158,11,0.6)] transition-shadow duration-300"
        >
          Begin
        </motion.button>

        {/* Rules summary */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="mt-16 text-white/20 text-xs font-['Inter'] leading-relaxed space-y-1"
        >
          <p>Roll dice · Move checkers · Bear off all 15 to win</p>
          <p>White moves 24→1 · Black moves 1→24</p>
        </motion.div>
      </motion.div>
    </div>
  );
}
