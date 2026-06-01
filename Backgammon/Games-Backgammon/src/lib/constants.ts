import type { BoardState } from './types.ts';

// Standard backgammon starting position.
// Points are 1-24. White moves from point 24 down to 1 (bearing off at 0).
// Black moves from point 1 up to 24 (bearing off at 25).
//
// White home board: points 1-6
// Black home board: points 19-24
export const INITIAL_BOARD: BoardState = {
  points: (() => {
    const pts = Array.from({ length: 24 }, () => ({ owner: null as null | 'white' | 'black', count: 0 }));
    // White checkers (moves 24 → 1)
    pts[23] = { owner: 'white', count: 2 }; // point 24
    pts[12] = { owner: 'white', count: 5 }; // point 13
    pts[7]  = { owner: 'white', count: 3 }; // point 8
    pts[5]  = { owner: 'white', count: 5 }; // point 6
    // Black checkers (moves 1 → 24)
    pts[0]  = { owner: 'black', count: 2 }; // point 1
    pts[11] = { owner: 'black', count: 5 }; // point 12
    pts[16] = { owner: 'black', count: 3 }; // point 17
    pts[18] = { owner: 'black', count: 5 }; // point 19
    return pts;
  })(),
  bar: { white: 0, black: 0 },
  borneOff: { white: 0, black: 0 },
};

// White home board: points 1-6 (array indices 0-5)
export const WHITE_HOME_POINTS = [1, 2, 3, 4, 5, 6];
// Black home board: points 19-24 (array indices 18-23)
export const BLACK_HOME_POINTS = [19, 20, 21, 22, 23, 24];

// White bears off from point 1 direction (moves decreasing)
// Black bears off from point 24 direction (moves increasing)
export const CHECKERS_PER_PLAYER = 15;
