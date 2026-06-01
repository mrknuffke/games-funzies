import { motion, AnimatePresence } from 'framer-motion';
import { Die } from './Die.tsx';
import type { DiceState } from '@/src/lib/types.ts';

interface Props {
  dice: DiceState;
  isDoubles: boolean;
}

export function Dice({ dice, isDoubles }: Props) {
  if (!dice.rolled) return null;

  const [v1, v2] = dice.values;
  const allValues = isDoubles ? [v1, v1, v1, v1] : [v1, v2];

  return (
    <AnimatePresence>
      <motion.div
        key={`${v1}-${v2}`}
        className="flex gap-2 items-center"
      >
        {allValues.map((val, i) => (
          <Die
            key={i}
            value={val}
            used={i >= dice.remaining.length}
            size={44}
          />
        ))}
      </motion.div>
    </AnimatePresence>
  );
}
