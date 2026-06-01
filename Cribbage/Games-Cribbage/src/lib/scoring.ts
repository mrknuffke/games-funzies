import { Card } from "./deck";

export interface ScoreDetail {
  name: string;
  points: number;
  cards: Card[];
}

export interface HandScore {
  total: number;
  details: ScoreDetail[];
}

// Helper to get all combinations of an array
function getCombinations<T>(array: T[], size: number): T[][] {
  const result: T[][] = [];
  const f = (prefix: T[], arr: T[]) => {
    if (prefix.length === size) {
      result.push(prefix);
      return;
    }
    for (let i = 0; i < arr.length; i++) {
      f([...prefix, arr[i]], arr.slice(i + 1));
    }
  };
  f([], array);
  return result;
}

export function scoreHand(
  hand: Card[],
  starter: Card,
  isCrib: boolean,
): HandScore {
  const allCards = [...hand, starter];
  let total = 0;
  const details: ScoreDetail[] = [];

  // 1. 15s
  for (let size = 2; size <= 5; size++) {
    const combos = getCombinations(allCards, size);
    for (const combo of combos) {
      const sum = combo.reduce((acc, card) => acc + card.value, 0);
      if (sum === 15) {
        total += 2;
        details.push({ name: "Fifteen", points: 2, cards: combo });
      }
    }
  }

  // 2. Pairs
  const pairs = getCombinations(allCards, 2);
  for (const pair of pairs) {
    if (pair[0].rank === pair[1].rank) {
      total += 2;
      details.push({ name: "Pair", points: 2, cards: pair });
    }
  }

  // 3. Runs
  const rankCounts = new Map<number, number>();
  for (const card of allCards) {
    rankCounts.set(card.order, (rankCounts.get(card.order) || 0) + 1);
  }

  const uniqueRanks = Array.from(rankCounts.keys()).sort((a, b) => a - b);
  let maxRunLength = 0;
  let runMultiplier = 1;
  let currentRunLength = 1;
  let currentMultiplier = rankCounts.get(uniqueRanks[0]) || 1;
  let bestRunStart = uniqueRanks[0];

  for (let i = 1; i < uniqueRanks.length; i++) {
    if (uniqueRanks[i] === uniqueRanks[i - 1] + 1) {
      currentRunLength++;
      currentMultiplier *= rankCounts.get(uniqueRanks[i]) || 1;
    } else {
      if (currentRunLength > maxRunLength) {
        maxRunLength = currentRunLength;
        runMultiplier = currentMultiplier;
        bestRunStart = uniqueRanks[i - currentRunLength];
      } else if (currentRunLength === maxRunLength && currentRunLength >= 3) {
        // In cribbage, you can't have two separate runs of 3+ in a 5 card hand
        // e.g. 1,2,3 and 7,8,9 is impossible with 5 cards.
      }
      currentRunLength = 1;
      currentMultiplier = rankCounts.get(uniqueRanks[i]) || 1;
    }
  }

  if (currentRunLength > maxRunLength) {
    maxRunLength = currentRunLength;
    runMultiplier = currentMultiplier;
    bestRunStart = uniqueRanks[uniqueRanks.length - currentRunLength];
  }

  if (maxRunLength >= 3) {
    const runPoints = maxRunLength * runMultiplier;
    total += runPoints;

    // To get the actual cards for details, we need to generate the combinations
    // For simplicity in details, we'll just add one entry for the total run score
    const runCards = allCards.filter(
      (c) => c.order >= bestRunStart && c.order < bestRunStart + maxRunLength,
    );
    details.push({
      name: `Run(s) of ${maxRunLength}`,
      points: runPoints,
      cards: runCards,
    });
  }

  // 4. Flushes
  const handSuit = hand[0].suit;
  const isHandFlush = hand.every((c) => c.suit === handSuit);
  const isStarterFlush = starter.suit === handSuit;

  if (isCrib) {
    if (isHandFlush && isStarterFlush) {
      total += 5;
      details.push({ name: "Flush", points: 5, cards: allCards });
    }
  } else {
    if (isHandFlush) {
      if (isStarterFlush) {
        total += 5;
        details.push({ name: "Flush", points: 5, cards: allCards });
      } else {
        total += 4;
        details.push({ name: "Flush", points: 4, cards: hand });
      }
    }
  }

  // 5. Nobs
  const jackInHand = hand.find(
    (c) => c.rank === "J" && c.suit === starter.suit,
  );
  if (jackInHand) {
    total += 1;
    details.push({ name: "His Nobs", points: 1, cards: [jackInHand, starter] });
  }

  return { total, details };
}

export function scorePegging(
  playedCards: Card[],
): { points: number; name: string }[] {
  if (playedCards.length === 0) return [];

  const scores: { points: number; name: string }[] = [];
  const currentTotal = playedCards.reduce((sum, card) => sum + card.value, 0);

  // 15
  if (currentTotal === 15) {
    scores.push({ points: 2, name: "Fifteen" });
  }

  // 31
  if (currentTotal === 31) {
    scores.push({ points: 2, name: "Thirty-One" });
  }

  // Pairs
  let pairCount = 0;
  const lastCard = playedCards[playedCards.length - 1];
  for (let i = playedCards.length - 2; i >= 0; i--) {
    if (playedCards[i].rank === lastCard.rank) {
      pairCount++;
    } else {
      break;
    }
  }

  if (pairCount === 1) scores.push({ points: 2, name: "Pair" });
  else if (pairCount === 2) scores.push({ points: 6, name: "Pair Royal" });
  else if (pairCount === 3)
    scores.push({ points: 12, name: "Double Pair Royal" });

  // Runs
  let maxRun = 0;
  for (let size = 3; size <= playedCards.length; size++) {
    const subset = playedCards.slice(playedCards.length - size);
    const sortedSubset = [...subset].sort((a, b) => a.order - b.order);
    let isRun = true;
    for (let i = 1; i < sortedSubset.length; i++) {
      if (sortedSubset[i].order !== sortedSubset[i - 1].order + 1) {
        isRun = false;
        break;
      }
    }
    if (isRun) {
      maxRun = size;
    }
  }

  if (maxRun >= 3) {
    scores.push({ points: maxRun, name: `Run of ${maxRun}` });
  }

  return scores;
}
