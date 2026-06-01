import { Overview } from './components/Overview.tsx';
import { Game } from './components/Game.tsx';
import { useGameStore } from './store/gameStore.ts';
import type { Difficulty, GameMode } from './lib/types.ts';

export default function App() {
  const phase = useGameStore(s => s.phase);
  const startGame = useGameStore(s => s.startGame);

  if (phase === 'setup') {
    return <Overview onStart={(mode: GameMode, difficulty: Difficulty) => startGame(mode, difficulty)} />;
  }

  return <Game />;
}
