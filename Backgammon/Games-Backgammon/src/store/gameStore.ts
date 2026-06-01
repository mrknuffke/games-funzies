import { create } from 'zustand';
import { applyMove, getInitialBoard, hasWon, isBackgammon, isGammon, pipCount } from '@/src/lib/board.ts';
import { consumeDie, rollDice } from '@/src/lib/dice.ts';
import { getLegalMoves, getLegalMovesFrom } from '@/src/lib/moves.ts';
import { getAIMoves } from '@/src/lib/ai.ts';
import type { Difficulty, GameMode, GameState, Move, Player } from '@/src/lib/types.ts';

function formatMove(move: Move): string {
  const from = move.from === 'bar' ? 'Bar' : `${move.from}`;
  const to = move.to === 'off' ? 'Off' : `${move.to}`;
  return `${from}→${to}${move.isHit ? ' *' : ''}`;
}

type Store = GameState & {
  // Actions
  startGame: (mode: GameMode, difficulty: Difficulty) => void;
  rollDiceAction: () => void;
  selectPoint: (point: number | 'bar') => void;
  makeMove: (move: Move) => void;
  endTurn: () => void;
  resetGame: () => void;
  // AI
  triggerAI: () => void;
};

const initialState: GameState = {
  board: getInitialBoard(),
  dice: { values: [1, 1], remaining: [], rolled: false },
  currentPlayer: 'white',
  phase: 'setup',
  selectedPoint: null,
  legalMovesFromSelected: [],
  gameMode: 'vs-ai',
  difficulty: 'medium',
  matchScore: { white: 0, black: 0 },
  winner: null,
  winType: null,
  lastMove: null,
  moveLog: [],
};

export const useGameStore = create<Store>((set, get) => ({
  ...initialState,

  startGame: (mode, difficulty) => {
    set({
      ...initialState,
      board: getInitialBoard(),
      gameMode: mode,
      difficulty,
      phase: 'rolling',
      currentPlayer: 'white',
      moveLog: [`Game started — ${mode === 'vs-ai' ? `vs AI (${difficulty})` : 'Two Player'}`],
    });
  },

  rollDiceAction: () => {
    const { phase, currentPlayer } = get();
    if (phase !== 'rolling') return;

    const dice = rollDice();
    const { board } = get();
    const legalMoves = getLegalMoves(board, currentPlayer, dice.remaining);

    if (legalMoves.length === 0) {
      // No legal moves — skip turn
      set(s => ({
        dice,
        phase: 'rolling',
        currentPlayer: s.currentPlayer === 'white' ? 'black' : 'white',
        moveLog: [...s.moveLog, `${currentPlayer} rolled ${dice.values[0]},${dice.values[1]} — no moves`],
      }));
      return;
    }

    set(s => ({
      dice,
      phase: 'moving',
      moveLog: [...s.moveLog, `${currentPlayer} rolled ${dice.values[0]},${dice.values[1]}`],
    }));
  },

  selectPoint: (point) => {
    const { board, currentPlayer, dice, phase } = get();
    if (phase !== 'moving') return;

    const movesFrom = getLegalMovesFrom(board, currentPlayer, point, dice.remaining);

    set({ selectedPoint: point, legalMovesFromSelected: movesFrom });
  },

  makeMove: (move) => {
    const { board, currentPlayer, dice, gameMode, difficulty } = get();

    const newBoard = applyMove(board, move, currentPlayer);
    const newDice = consumeDie(dice, move.dieUsed);

    // Check for win
    if (hasWon(newBoard, currentPlayer)) {
      const won = currentPlayer;
      const loser: Player = won === 'white' ? 'black' : 'white';
      const backgammon = isBackgammon(newBoard, won, loser);
      const gammon = !backgammon && isGammon(newBoard, loser);
      const winType = backgammon ? 'backgammon' : gammon ? 'gammon' : 'normal';
      const points = backgammon ? 3 : gammon ? 2 : 1;

      set(s => ({
        board: newBoard,
        dice: newDice,
        phase: 'game-over',
        winner: won,
        winType,
        selectedPoint: null,
        legalMovesFromSelected: [],
        lastMove: move,
        matchScore: {
          ...s.matchScore,
          [won]: s.matchScore[won] + points,
        },
        moveLog: [...s.moveLog, formatMove(move), `${won} wins (${winType})!`],
      }));
      return;
    }

    // Check if more moves remain
    const remainingMoves = getLegalMoves(newBoard, currentPlayer, newDice.remaining);

    set(s => ({
      board: newBoard,
      dice: newDice,
      selectedPoint: null,
      legalMovesFromSelected: [],
      lastMove: move,
      moveLog: [...s.moveLog, formatMove(move)],
    }));

    if (newDice.remaining.length === 0 || remainingMoves.length === 0) {
      // End turn
      const next: Player = currentPlayer === 'white' ? 'black' : 'white';
      set({ phase: 'rolling', currentPlayer: next });

      // Trigger AI if needed
      if (gameMode === 'vs-ai' && next === 'black') {
        setTimeout(() => get().triggerAI(), 800);
      }
    }
  },

  endTurn: () => {
    const { currentPlayer, gameMode } = get();
    const next: Player = currentPlayer === 'white' ? 'black' : 'white';
    set({ phase: 'rolling', currentPlayer: next, selectedPoint: null, legalMovesFromSelected: [] });

    if (gameMode === 'vs-ai' && next === 'black') {
      setTimeout(() => get().triggerAI(), 800);
    }
  },

  triggerAI: () => {
    const { board, currentPlayer, difficulty, gameMode, phase } = get();
    if (gameMode !== 'vs-ai' || currentPlayer !== 'black') return;
    if (phase === 'game-over') return;

    // Roll for AI
    const dice = rollDice();
    const legalMoves = getLegalMoves(board, currentPlayer, dice.remaining);

    set(s => ({
      dice,
      phase: 'moving',
      moveLog: [...s.moveLog, `black rolled ${dice.values[0]},${dice.values[1]}`],
    }));

    if (legalMoves.length === 0) {
      set(s => ({
        phase: 'rolling',
        currentPlayer: 'white',
        moveLog: [...s.moveLog, 'black — no moves'],
      }));
      return;
    }

    // Get AI move sequence with a delay for feel
    setTimeout(() => {
      const { board: currentBoard } = get();
      const aiMoves = getAIMoves(currentBoard, 'black', dice.remaining, difficulty);
      let currentBoardState = currentBoard;
      let currentDice = dice;

      // Execute moves one at a time with small delays
      const executeMoves = (moves: Move[], idx: number) => {
        if (idx >= moves.length) {
          set(s => ({ phase: 'rolling', currentPlayer: 'white', moveLog: [...s.moveLog, '(AI done)'] }));
          return;
        }
        const move = moves[idx];
        currentBoardState = applyMove(currentBoardState, move, 'black');
        currentDice = consumeDie(currentDice, move.dieUsed);

        const won = hasWon(currentBoardState, 'black');
        if (won) {
          const loser: Player = 'white';
          const backgammon = isBackgammon(currentBoardState, 'black', loser);
          const gammon = !backgammon && isGammon(currentBoardState, loser);
          const winType = backgammon ? 'backgammon' : gammon ? 'gammon' : 'normal';
          const points = backgammon ? 3 : gammon ? 2 : 1;
          set(s => ({
            board: currentBoardState,
            dice: currentDice,
            phase: 'game-over',
            winner: 'black',
            winType,
            lastMove: move,
            matchScore: { ...s.matchScore, black: s.matchScore.black + points },
            moveLog: [...s.moveLog, formatMove(move), `black wins (${winType})!`],
          }));
          return;
        }

        set(s => ({
          board: currentBoardState,
          dice: currentDice,
          lastMove: move,
          moveLog: [...s.moveLog, formatMove(move)],
        }));

        setTimeout(() => executeMoves(moves, idx + 1), 400);
      };

      executeMoves(aiMoves, 0);
    }, 600);
  },

  resetGame: () => {
    set({ ...initialState, board: getInitialBoard() });
  },
}));

// Selectors
export const selectWhitePips = (s: Store) => pipCount(s.board, 'white');
export const selectBlackPips = (s: Store) => pipCount(s.board, 'black');
