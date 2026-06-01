import type { BoardState, Move, Player } from './types.ts';
import { INITIAL_BOARD } from './constants.ts';

export function cloneBoard(board: BoardState): BoardState {
  return {
    points: board.points.map(p => ({ ...p })),
    bar: { ...board.bar },
    borneOff: { ...board.borneOff },
  };
}

export function getInitialBoard(): BoardState {
  return cloneBoard(INITIAL_BOARD);
}

// Apply a move to the board, returning a new board state.
export function applyMove(board: BoardState, move: Move, player: Player): BoardState {
  const b = cloneBoard(board);
  const opponent: Player = player === 'white' ? 'black' : 'white';

  // Remove checker from source
  if (move.from === 'bar') {
    b.bar[player]--;
  } else {
    const fromIdx = move.from - 1;
    b.points[fromIdx].count--;
    if (b.points[fromIdx].count === 0) {
      b.points[fromIdx].owner = null;
    }
  }

  // Handle bearing off
  if (move.to === 'off') {
    b.borneOff[player]++;
    return b;
  }

  const toIdx = move.to - 1;

  // Hit opponent blot
  if (move.isHit) {
    b.bar[opponent]++;
    b.points[toIdx].count = 0;
    b.points[toIdx].owner = null;
  }

  // Place checker on destination
  b.points[toIdx].count++;
  b.points[toIdx].owner = player;

  return b;
}

// Calculate pip count for a player (lower = closer to winning)
export function pipCount(board: BoardState, player: Player): number {
  let total = 0;
  if (player === 'white') {
    // White moves 24→1, pip count = sum of point values
    for (let i = 0; i < 24; i++) {
      if (board.points[i].owner === 'white') {
        total += board.points[i].count * (i + 1);
      }
    }
    total += board.bar.white * 25; // bar checkers count as 25
  } else {
    // Black moves 1→24, pip count = sum of (25 - point)
    for (let i = 0; i < 24; i++) {
      if (board.points[i].owner === 'black') {
        total += board.points[i].count * (24 - i);
      }
    }
    total += board.bar.black * 25;
  }
  return total;
}

// Check if all checkers are in the home board (for bearing off eligibility)
export function allCheckersHome(board: BoardState, player: Player): boolean {
  if (board.bar[player] > 0) return false;
  if (player === 'white') {
    // All white checkers must be on points 1-6 (indices 0-5)
    for (let i = 6; i < 24; i++) {
      if (board.points[i].owner === 'white' && board.points[i].count > 0) return false;
    }
  } else {
    // All black checkers must be on points 19-24 (indices 18-23)
    for (let i = 0; i < 18; i++) {
      if (board.points[i].owner === 'black' && board.points[i].count > 0) return false;
    }
  }
  return true;
}

// Check if a player has won (all 15 checkers borne off)
export function hasWon(board: BoardState, player: Player): boolean {
  return board.borneOff[player] === 15;
}

// Gammon: opponent has borne off zero
export function isGammon(board: BoardState, loser: Player): boolean {
  return board.borneOff[loser] === 0;
}

// Backgammon: opponent has borne off zero AND has checker on bar or in winner's home board
export function isBackgammon(board: BoardState, winner: Player, loser: Player): boolean {
  if (!isGammon(board, loser)) return false;
  if (board.bar[loser] > 0) return true;
  const winnerHome = winner === 'white' ? [0, 1, 2, 3, 4, 5] : [18, 19, 20, 21, 22, 23];
  return winnerHome.some(i => board.points[i].owner === loser && board.points[i].count > 0);
}
