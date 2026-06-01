export type Player = 'white' | 'black';
export type GameMode = 'vs-ai' | 'two-player';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type GamePhase = 'setup' | 'rolling' | 'moving' | 'game-over';

export interface PointState {
  owner: Player | null;
  count: number;
}

export interface BoardState {
  // Indices 0-23: board points (0 = black's home entry, 23 = white's home entry)
  // Standard: white moves from 24->1, black moves from 1->24
  // We store points 1..24 in array indices 0..23
  points: PointState[]; // length 24
  bar: { white: number; black: number };
  borneOff: { white: number; black: number };
}

export interface Move {
  from: number | 'bar'; // point index 1-24, or 'bar'
  to: number | 'off';   // point index 1-24, or 'off'
  dieUsed: number;
  isHit: boolean;
}

export interface DiceState {
  values: [number, number];
  remaining: number[]; // die values still available (doubles = 4 of same)
  rolled: boolean;
}

export interface GameState {
  board: BoardState;
  dice: DiceState;
  currentPlayer: Player;
  phase: GamePhase;
  selectedPoint: number | 'bar' | null; // point selected by current player
  legalMovesFromSelected: Move[];
  gameMode: GameMode;
  difficulty: Difficulty;
  matchScore: { white: number; black: number };
  winner: Player | null;
  winType: 'normal' | 'gammon' | 'backgammon' | null;
  lastMove: Move | null;
  moveLog: string[];
}
