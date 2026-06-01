import type { BoardState, Difficulty, Move, Player } from './types.ts';
import { pipCount } from './board.ts';
import { getLegalMoves } from './moves.ts';

interface MoveSequence {
  moves: Move[];
  finalBoard: BoardState;
}

// Generate all possible complete move sequences for a player
function getAllMoveSequences(
  board: BoardState,
  player: Player,
  diceRemaining: number[]
): MoveSequence[] {
  if (diceRemaining.length === 0) return [{ moves: [], finalBoard: board }];

  const results: MoveSequence[] = [];
  const uniqueDice = [...new Set(diceRemaining)];

  for (const die of uniqueDice) {
    const moves = getLegalMoves(board, player, [die]);
    if (moves.length === 0) {
      // Can't use this die, try remaining
      const rest = removeDie(diceRemaining, die);
      const subSeqs = getAllMoveSequences(board, player, rest);
      for (const seq of subSeqs) {
        results.push(seq);
      }
    } else {
      for (const move of moves) {
        const newBoard = applyMoveForAI(board, move, player);
        const rest = removeDie(diceRemaining, die);
        const subSeqs = getAllMoveSequences(newBoard, player, rest);
        for (const seq of subSeqs) {
          results.push({ moves: [move, ...seq.moves], finalBoard: seq.finalBoard });
        }
      }
    }
  }

  if (results.length === 0) {
    results.push({ moves: [], finalBoard: board });
  }

  return results;
}

// Heuristic board evaluation for a player (higher = better)
function evaluateBoard(board: BoardState, player: Player): number {
  const opponent: Player = player === 'white' ? 'black' : 'white';
  let score = 0;

  // Pip count differential (biggest factor)
  const myPips = pipCount(board, player);
  const opponentPips = pipCount(board, opponent);
  score += (opponentPips - myPips) * 2;

  // Borne off checkers (very good)
  score += board.borneOff[player] * 10;
  score -= board.borneOff[opponent] * 10;

  // Bar penalty (very bad to be on bar)
  score -= board.bar[player] * 15;
  score += board.bar[opponent] * 15;

  // Blot exposure penalty (single checkers are vulnerable)
  for (let i = 0; i < 24; i++) {
    const pt = board.points[i];
    if (pt.owner === player && pt.count === 1) {
      // Penalize blots, especially in opponent's home area
      const isInOpponentHome = player === 'white'
        ? i >= 18 // points 19-24
        : i < 6;  // points 1-6
      score -= isInOpponentHome ? 8 : 4;
    }
    if (pt.owner === opponent && pt.count === 1) {
      score += 4; // opponent blot = opportunity
    }
  }

  // Prime bonus (consecutive points blocked = strong prime)
  let consecutiveOwned = 0;
  let maxPrime = 0;
  for (let i = 0; i < 24; i++) {
    if (board.points[i].owner === player && board.points[i].count >= 2) {
      consecutiveOwned++;
      maxPrime = Math.max(maxPrime, consecutiveOwned);
    } else {
      consecutiveOwned = 0;
    }
  }
  score += maxPrime * 3;

  // Anchor bonus (having 2+ checkers in opponent's home board)
  const anchorRange = player === 'white' ? [18, 23] : [0, 5];
  let anchors = 0;
  for (let i = anchorRange[0]; i <= anchorRange[1]; i++) {
    if (board.points[i].owner === player && board.points[i].count >= 2) {
      anchors++;
    }
  }
  score += anchors * 5;

  return score;
}

function removeDie(dice: number[], value: number): number[] {
  const idx = dice.indexOf(value);
  if (idx === -1) return dice;
  const copy = [...dice];
  copy.splice(idx, 1);
  return copy;
}

function applyMoveForAI(board: BoardState, move: Move, player: Player): BoardState {
  const b = {
    points: board.points.map(p => ({ ...p })),
    bar: { ...board.bar },
    borneOff: { ...board.borneOff },
  };
  const opponent: Player = player === 'white' ? 'black' : 'white';

  if (move.from === 'bar') {
    b.bar[player]--;
  } else {
    const fi = move.from - 1;
    b.points[fi] = { ...b.points[fi], count: b.points[fi].count - 1 };
    if (b.points[fi].count === 0) b.points[fi] = { ...b.points[fi], owner: null };
  }

  if (move.to === 'off') {
    b.borneOff[player]++;
    return b;
  }

  const ti = move.to - 1;
  if (move.isHit) {
    b.bar[opponent]++;
    b.points[ti] = { owner: null, count: 0 };
  }
  b.points[ti] = { owner: player, count: (b.points[ti].owner === player ? b.points[ti].count : 0) + 1 };
  return b;
}

// Pick the best move sequence for the AI
export function getAIMoves(
  board: BoardState,
  player: Player,
  diceRemaining: number[],
  difficulty: Difficulty
): Move[] {
  const sequences = getAllMoveSequences(board, player, diceRemaining);

  if (sequences.length === 0) return [];

  if (difficulty === 'easy') {
    // Random sequence
    const seq = sequences[Math.floor(Math.random() * sequences.length)];
    return seq.moves;
  }

  if (difficulty === 'medium') {
    // Greedy: minimize own pip count
    let best = sequences[0];
    let bestScore = -Infinity;
    for (const seq of sequences) {
      const myPips = pipCount(seq.finalBoard, player);
      const score = -myPips;
      if (score > bestScore) {
        bestScore = score;
        best = seq;
      }
    }
    return best.moves;
  }

  // Hard: full heuristic evaluation
  let best = sequences[0];
  let bestScore = -Infinity;
  for (const seq of sequences) {
    const score = evaluateBoard(seq.finalBoard, player);
    if (score > bestScore) {
      bestScore = score;
      best = seq;
    }
  }
  return best.moves;
}
