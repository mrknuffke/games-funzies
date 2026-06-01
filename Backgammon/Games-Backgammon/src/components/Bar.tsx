import { AnimatePresence } from 'framer-motion';
import { Checker } from './Checker.tsx';
import type { Player } from '@/src/lib/types.ts';

interface Props {
  whiteCount: number;
  blackCount: number;
  currentPlayer: Player;
  isLegalSource: boolean;
  isSelected: boolean;
  onSelect: () => void;
}

export function Bar({
  whiteCount,
  blackCount,
  currentPlayer,
  isLegalSource,
  isSelected,
  onSelect,
}: Props) {
  const hasCurrentPlayerChecker = currentPlayer === 'white' ? whiteCount > 0 : blackCount > 0;

  return (
    <div
      onClick={hasCurrentPlayerChecker && isLegalSource ? onSelect : undefined}
      className={`w-16 flex-shrink-0 flex flex-col items-center justify-center gap-4 relative ${
        hasCurrentPlayerChecker && isLegalSource ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      {/* Bar background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#2a1a08] via-[#1a1008] to-[#2a1a08]" />

      {/* Center line */}
      <div className="absolute top-1/2 left-2 right-2 h-px bg-amber-600/20" />

      {/* Selected glow */}
      {isSelected && (
        <div
          className="absolute inset-0 pointer-events-none animate-pulse"
          style={{ background: 'radial-gradient(ellipse at center, rgba(251,191,36,0.2) 0%, transparent 70%)' }}
        />
      )}

      {/* Black checkers (top) */}
      <div className="relative z-10 flex flex-col items-center gap-1">
        <AnimatePresence>
          {Array.from({ length: blackCount }).map((_, i) => (
            <Checker
              key={`black-${i}`}
              player="black"
              selected={isSelected && currentPlayer === 'black'}
              isLast={i === blackCount - 1}
              stackIndex={i}
              size={40}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* White checkers (bottom) */}
      <div className="relative z-10 flex flex-col-reverse items-center gap-1">
        <AnimatePresence>
          {Array.from({ length: whiteCount }).map((_, i) => (
            <Checker
              key={`white-${i}`}
              player="white"
              selected={isSelected && currentPlayer === 'white'}
              isLast={i === whiteCount - 1}
              stackIndex={i}
              size={40}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
