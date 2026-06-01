import { motion } from 'framer-motion';
import type { Player } from '@/src/lib/types.ts';

interface Props {
  player: Player;
  count: number;
  isLegalDestination: boolean;
  onBearOff: () => void;
}

export function BearOffTray({ player, count, isLegalDestination, onBearOff }: Props) {
  const isWhite = player === 'white';

  return (
    <div
      onClick={isLegalDestination ? onBearOff : undefined}
      className={`w-14 flex flex-col items-center justify-center gap-1 relative rounded ${
        isLegalDestination ? 'cursor-pointer' : 'cursor-default'
      }`}
      style={{
        background: 'linear-gradient(to bottom, #1a1008, #0d0804)',
        border: isLegalDestination ? '1px solid rgba(251,191,36,0.5)' : '1px solid rgba(255,255,255,0.05)',
        boxShadow: isLegalDestination ? '0 0 20px rgba(251,191,36,0.3)' : 'none',
      }}
    >
      {isLegalDestination && (
        <motion.div
          className="absolute inset-0 rounded pointer-events-none"
          animate={{ opacity: [0.2, 0.6, 0.2] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          style={{ background: 'radial-gradient(ellipse, rgba(251,191,36,0.3) 0%, transparent 70%)' }}
        />
      )}

      <div className="text-white/20 text-[9px] font-['Inter'] uppercase tracking-wider">Off</div>

      <div className="flex flex-col items-center gap-0.5">
        {Array.from({ length: Math.min(count, 10) }).map((_, i) => (
          <div
            key={i}
            className="rounded-full"
            style={{
              width: 32,
              height: 8,
              background: isWhite
                ? 'radial-gradient(circle, #e8e0d0, #b8b0a0)'
                : 'radial-gradient(circle, #3a2a1a, #0d0804)',
              boxShadow: isWhite
                ? 'inset 0 1px 2px rgba(255,255,255,0.5)'
                : 'inset 0 1px 2px rgba(255,255,255,0.1)',
              border: isWhite ? '1px solid rgba(255,255,255,0.3)' : '1px solid rgba(255,255,255,0.05)',
            }}
          />
        ))}
      </div>

      {count > 0 && (
        <div className="text-amber-400/70 text-sm font-bold font-['Inter']">{count}</div>
      )}
    </div>
  );
}
