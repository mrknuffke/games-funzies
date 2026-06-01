import { motion } from 'framer-motion';

interface Props {
  value: number;
  used?: boolean;
  size?: number;
}

const DOT_POSITIONS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[25, 25], [75, 75]],
  3: [[25, 25], [50, 50], [75, 75]],
  4: [[25, 25], [75, 25], [25, 75], [75, 75]],
  5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]],
  6: [[25, 20], [75, 20], [25, 50], [75, 50], [25, 80], [75, 80]],
};

export function Die({ value, used = false, size = 52 }: Props) {
  const dots = DOT_POSITIONS[value] ?? [];

  return (
    <motion.div
      initial={{ rotateX: 720, rotateZ: Math.random() * 360, scale: 0.5, opacity: 0 }}
      animate={{ rotateX: 0, rotateZ: 0, scale: 1, opacity: used ? 0.3 : 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      style={{ width: size, height: size }}
      className={`relative rounded-xl border flex-shrink-0 ${
        used
          ? 'border-white/10 bg-white/5'
          : 'border-amber-400/40 bg-gradient-to-br from-amber-50 to-amber-100 shadow-[0_0_15px_rgba(245,158,11,0.35)]'
      }`}
    >
      <svg width={size} height={size} viewBox="0 0 100 100" className="absolute inset-0">
        {dots.map(([cx, cy], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={9}
            fill={used ? 'rgba(255,255,255,0.2)' : '#1a1008'}
          />
        ))}
      </svg>
    </motion.div>
  );
}
