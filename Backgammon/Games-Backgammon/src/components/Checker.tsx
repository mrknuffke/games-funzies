import { motion } from 'framer-motion';
import type { Player } from '@/src/lib/types.ts';

interface Props {
  player: Player;
  selected?: boolean;
  isLast?: boolean; // topmost checker in a stack (clickable)
  stackIndex: number;
  onClick?: () => void;
  size?: number;
}

export function Checker({ player, selected = false, isLast = false, stackIndex, onClick, size = 36 }: Props) {
  const isWhite = player === 'white';

  return (
    <motion.div
      layout
      layoutId={undefined}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.6, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25, delay: stackIndex * 0.03 }}
      onClick={isLast ? onClick : undefined}
      style={{ width: size, height: size }}
      className={`relative rounded-full flex-shrink-0 select-none ${isLast ? 'cursor-pointer' : 'cursor-default'}`}
    >
      {/* Glow when selected */}
      {selected && (
        <motion.div
          layoutId="checker-glow"
          className="absolute inset-[-4px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(251,191,36,0.6) 0%, transparent 70%)',
            filter: 'blur(4px)',
          }}
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
        />
      )}

      {/* Checker body */}
      <div
        className={`w-full h-full rounded-full relative overflow-hidden ${
          selected ? 'ring-2 ring-amber-400 ring-offset-1 ring-offset-transparent' : ''
        }`}
        style={{
          background: isWhite
            ? 'radial-gradient(circle at 35% 35%, #f5f5f0, #d4cfc0 60%, #b8b0a0)'
            : 'radial-gradient(circle at 35% 35%, #3a2a1a, #1a1008 60%, #0d0804)',
          boxShadow: isWhite
            ? 'inset 0 -2px 4px rgba(0,0,0,0.3), inset 0 2px 4px rgba(255,255,255,0.8), 0 2px 6px rgba(0,0,0,0.5)'
            : 'inset 0 -2px 4px rgba(0,0,0,0.8), inset 0 2px 4px rgba(255,255,255,0.15), 0 2px 6px rgba(0,0,0,0.6)',
        }}
      >
        {/* Highlight ring */}
        <div
          className="absolute inset-[2px] rounded-full border"
          style={{
            borderColor: isWhite ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.1)',
          }}
        />
      </div>
    </motion.div>
  );
}
