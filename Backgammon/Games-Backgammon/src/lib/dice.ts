import type { DiceState } from './types.ts';

export function rollDie(): number {
  return Math.floor(Math.random() * 6) + 1;
}

export function rollDice(): DiceState {
  const a = rollDie();
  const b = rollDie();
  const values: [number, number] = [a, b];
  // Doubles give four moves of that value
  const remaining = a === b ? [a, a, a, a] : [a, b];
  return { values, remaining, rolled: true };
}

export function consumeDie(dice: DiceState, value: number): DiceState {
  const idx = dice.remaining.indexOf(value);
  if (idx === -1) throw new Error(`Die value ${value} not available`);
  const remaining = [...dice.remaining];
  remaining.splice(idx, 1);
  return { ...dice, remaining };
}

export function hasMovesRemaining(dice: DiceState): boolean {
  return dice.remaining.length > 0;
}
