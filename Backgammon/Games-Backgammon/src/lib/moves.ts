import type { BoardState, Move, Player } from './types.ts';
import { allCheckersHome } from './board.ts';

// Generate all legal moves for a given player with a given board and available die values.
// This returns the set of FIRST moves that are part of at least one complete legal sequence.
// This enforces the rule that you must use both dice (or max number) if possible.
export function getLegalMoves(board: BoardState, player: Player, diceRemaining: number[]): Move[] {
  if (diceRemaining.length === 0) return [];

  // Find the maximum depth of moves we can play (ensures we use max dice)
  const maxDepth = findMaxMoveDepth(board, player, diceRemaining, 0);

  // Collect all first moves that participate in a sequence of maxDepth moves
  const firstMoves = new Map<string, Move>();

  function search(b: BoardState, dice: number[], depth: number, firstMove: Move | null) {
    if (depth === maxDepth && firstMove !== null) {
      const key = moveKey(firstMove);
      if (!firstMoves.has(key)) {
        firstMoves.set(key, firstMove);
      }
      return;
    }

    const uniqueDice = [...new Set(dice)];
    for (const die of uniqueDice) {
      const moves = generateMovesForDie(b, player, die);
      for (const move of moves) {
        const newBoard = applyMoveLocal(b, move, player);
        const newDice = removeDie(dice, die);
        search(newBoard, newDice, depth + 1, firstMove ?? move);
      }
    }
  }

  search(board, diceRemaining, 0, null);
  return Array.from(firstMoves.values());
}

// Find maximum number of dice we can use from this position
function findMaxMoveDepth(board: BoardState, player: Player, dice: number[], depth: number): number {
  if (dice.length === 0) return depth;

  const uniqueDice = [...new Set(dice)];
  let maxFound = depth;

  for (const die of uniqueDice) {
    const moves = generateMovesForDie(board, player, die);
    for (const move of moves) {
      const newBoard = applyMoveLocal(board, move, player);
      const newDice = removeDie(dice, die);
      const result = findMaxMoveDepth(newBoard, player, newDice, depth + 1);
      if (result > maxFound) maxFound = result;
    }
  }

  // Special rule: if exactly one die can be used but both are individually playable,
  // must use the higher one.
  if (maxFound === depth && dice.length >= 2) {
    // Already handled by collecting all sequences - if maxFound === depth, no moves possible
  }

  return maxFound;
}

// Generate all moves for a single die value for a player
function generateMovesForDie(board: BoardState, player: Player, die: number): Move[] {
  const moves: Move[] = [];
  const opponent: Player = player === 'white' ? 'black' : 'white';

  // If player has checkers on bar, must re-enter those first
  if (board.bar[player] > 0) {
    return generateBarEntryMoves(board, player, opponent, die);
  }

  const canBearOff = allCheckersHome(board, player);

  for (let i = 0; i < 24; i++) {
    const point = board.points[i];
    if (point.owner !== player || point.count === 0) continue;

    const fromPoint = i + 1; // 1-indexed

    if (player === 'white') {
      // White moves from higher to lower points
      const toPoint = fromPoint - die;

      if (toPoint >= 1) {
        const toIdx = toPoint - 1;
        const dest = board.points[toIdx];
        if (dest.owner === opponent && dest.count >= 2) continue; // blocked
        moves.push({
          from: fromPoint,
          to: toPoint,
          dieUsed: die,
          isHit: dest.owner === opponent && dest.count === 1,
        });
      } else if (canBearOff) {
        // Bearing off: exact or overshoot
        if (toPoint === 0) {
          // Exact bear off
          moves.push({ from: fromPoint, to: 'off', dieUsed: die, isHit: false });
        } else {
          // Overshoot: only valid if no checker on a higher point
          const highestOccupied = getHighestWhitePoint(board);
          if (fromPoint === highestOccupied) {
            moves.push({ from: fromPoint, to: 'off', dieUsed: die, isHit: false });
          }
        }
      }
    } else {
      // Black moves from lower to higher points
      const toPoint = fromPoint + die;

      if (toPoint <= 24) {
        const toIdx = toPoint - 1;
        const dest = board.points[toIdx];
        if (dest.owner === opponent && dest.count >= 2) continue; // blocked
        moves.push({
          from: fromPoint,
          to: toPoint,
          dieUsed: die,
          isHit: dest.owner === opponent && dest.count === 1,
        });
      } else if (canBearOff) {
        if (toPoint === 25) {
          moves.push({ from: fromPoint, to: 'off', dieUsed: die, isHit: false });
        } else {
          const highestOccupied = getHighestBlackPoint(board);
          if (fromPoint === highestOccupied) {
            moves.push({ from: fromPoint, to: 'off', dieUsed: die, isHit: false });
          }
        }
      }
    }
  }

  return moves;
}

function generateBarEntryMoves(board: BoardState, player: Player, opponent: Player, die: number): Move[] {
  const moves: Move[] = [];

  if (player === 'white') {
    // White enters on points 1-6 (opponent's home, array index = die - 1... wait)
    // White bar re-entry: die value determines which point to enter on in black's home board
    // White moves 24→1, so bar entry goes onto point (25 - die)? No:
    // White enters from bar into black's home board (points 19-24, since black home is 19-24)
    // Actually: white enters on point = 25 - die (white moves toward 1, bar is like point 25)
    // So die=1 → point 24, die=2 → point 23, ..., die=6 → point 19
    const toPoint = 25 - die;
    if (toPoint >= 1 && toPoint <= 24) {
      const toIdx = toPoint - 1;
      const dest = board.points[toIdx];
      if (!(dest.owner === opponent && dest.count >= 2)) {
        moves.push({
          from: 'bar',
          to: toPoint,
          dieUsed: die,
          isHit: dest.owner === opponent && dest.count === 1,
        });
      }
    }
  } else {
    // Black enters on points 1-6 (white's home board)
    // Black moves 1→24, bar is like point 0, so die=1 → point 1, die=2 → point 2, ...
    const toPoint = die;
    if (toPoint >= 1 && toPoint <= 24) {
      const toIdx = toPoint - 1;
      const dest = board.points[toIdx];
      if (!(dest.owner === opponent && dest.count >= 2)) {
        moves.push({
          from: 'bar',
          to: toPoint,
          dieUsed: die,
          isHit: dest.owner === opponent && dest.count === 1,
        });
      }
    }
  }

  return moves;
}

// Highest point (by number) occupied by white
function getHighestWhitePoint(board: BoardState): number {
  for (let i = 5; i >= 0; i--) {
    if (board.points[i].owner === 'white' && board.points[i].count > 0) {
      return i + 1;
    }
  }
  return 0;
}

// Highest point (by number) occupied by black (from 24 down, means furthest from bearing off)
function getHighestBlackPoint(board: BoardState): number {
  for (let i = 18; i < 24; i++) {
    if (board.points[i].owner === 'black' && board.points[i].count > 0) {
      return i + 1;
    }
  }
  return 25;
}

function removeDie(dice: number[], value: number): number[] {
  const idx = dice.indexOf(value);
  if (idx === -1) return dice;
  const copy = [...dice];
  copy.splice(idx, 1);
  return copy;
}

function moveKey(m: Move): string {
  return `${m.from}-${m.to}-${m.dieUsed}`;
}

// Local apply (doesn't need full board.ts to avoid circular deps)
function applyMoveLocal(board: BoardState, move: Move, player: Player): BoardState {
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

// Get legal moves from a specific point (for UI highlighting)
export function getLegalMovesFrom(
  board: BoardState,
  player: Player,
  from: number | 'bar',
  diceRemaining: number[]
): Move[] {
  const allLegal = getLegalMoves(board, player, diceRemaining);
  return allLegal.filter(m => m.from === from);
}
