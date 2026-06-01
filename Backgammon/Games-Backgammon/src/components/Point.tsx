import { motion, AnimatePresence } from 'framer-motion';
import { Checker } from './Checker.tsx';
import type { Player, PointState } from '@/src/lib/types.ts';

interface Props {
  pointNumber: number;
  state: PointState;
  isTop: boolean;
  isLegalDestination: boolean;
  isSelected: boolean;
  currentPlayer: Player;
  onSelect: () => void;
  onMoveHere: () => void;
}

export function Point({
  pointNumber,
  state,
  isTop,
  isLegalDestination,
  isSelected,
  currentPlayer,
  onSelect,
  onMoveHere,
}: Props) {
  const isEven = pointNumber % 2 === 0;
  const hasCheckers = state.count > 0;
  const isClickable = (hasCheckers && state.owner === currentPlayer) || isLegalDestination;

  const handleClick = () => {
    if (isLegalDestination) {
      onMoveHere();
    } else if (hasCheckers && state.owner === currentPlayer) {
      onSelect();
    }
  };

  const triangleColor = isEven ? '#8B1A1A' : '#1a3a2a';

  const clipPath = isTop
    ? `polygon(0% 0%, 100% 0%, 50% 100%)`
    : `polygon(50% 0%, 0% 100%, 100% 100%)`;

  const checkers = Array.from({ length: Math.min(state.count, 15) });
  const showCount = state.count > 5;
  const visibleCheckers = showCount ? checkers.slice(0, 5) : checkers;

  return (
    <div
      onClick={handleClick}
      className={`relative flex-1 min-w-0 ${isClickable ? 'cursor-pointer' : 'cursor-default'} group`}
      style={{ height: '100%' }}
    >
      {/* Triangle */}
      <div
        className="absolute inset-0 transition-all duration-200"
        style={{
          clipPath,
          background: isLegalDestination
            ? `radial-gradient(ellipse, rgba(251,191,36,0.5) 0%, ${triangleColor} 80%)`
            : triangleColor,
          filter: isLegalDestination ? 'brightness(1.4)' : 'none',
        }}
      />

      {/* Legal destination pulse */}
      {isLegalDestination && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ clipPath }}
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        >
          <div className="w-full h-full bg-amber-400/30" />
        </motion.div>
      )}

      {/* Point number */}
      <div
        className={`absolute font-['Inter'] text-[10px] text-white/25 font-medium select-none left-1/2 -translate-x-1/2 ${
          isTop ? '-bottom-4' : '-top-4'
        }`}
      >
        {pointNumber}
      </div>

      {/* Checkers */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 flex flex-col items-center gap-[2px] ${
          isTop ? 'top-1' : 'bottom-1'
        } ${isTop ? '' : 'flex-col-reverse'}`}
      >
        <AnimatePresence>
          {state.owner && visibleCheckers.map((_, i) => (
            <Checker
              key={i}
              player={state.owner as Player}
              selected={isSelected && i === visibleCheckers.length - 1}
              isLast={i === visibleCheckers.length - 1}
              stackIndex={i}
              onClick={i === visibleCheckers.length - 1 ? onSelect : undefined}
              size={48}
            />
          ))}
        </AnimatePresence>

        {showCount && state.owner && (
          <div className="w-6 h-6 rounded-full bg-amber-500 text-amber-950 text-[10px] font-bold flex items-center justify-center font-['Inter'] shadow-lg">
            {state.count}
          </div>
        )}
      </div>
    </div>
  );
}
