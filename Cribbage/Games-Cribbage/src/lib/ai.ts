import { Card } from "./deck";
import { scoreHand, scorePegging } from "./scoring";
import { Difficulty } from "../store/gameStore";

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

const ALL_RANKS = ["A","2","3","4","5","6","7","8","9","10","J","Q","K"] as const;

function makeDummyStarter(rank: typeof ALL_RANKS[number]): Card {
  return {
    id: "dummy-" + rank,
    suit: "spades",
    rank,
    value: rank === "A" ? 1 : ["J","Q","K"].includes(rank) ? 10 : parseInt(rank),
    order: ALL_RANKS.indexOf(rank) + 1,
  };
}

/** Describe what's in a 4-card kept hand in plain terms. */
function describeKeptHand(kept: Card[], starterRanks = ALL_RANKS): string {
  const parts: string[] = [];

  // Count guaranteed points (averaged over starters)
  let totalScore = 0;
  for (const rank of starterRanks) {
    totalScore += scoreHand(kept, makeDummyStarter(rank), false).total;
  }
  const avgScore = (totalScore / starterRanks.length).toFixed(1);

  // Detect features in the 4-card hand (no starter)
  const values = kept.map((c) => c.value);
  const ranks = kept.map((c) => c.rank);
  const suits = kept.map((c) => c.suit);
  const orders = kept.map((c) => c.order).sort((a, b) => a - b);

  // Pairs
  const rankCounts = new Map<string, number>();
  for (const r of ranks) rankCounts.set(r, (rankCounts.get(r) ?? 0) + 1);
  const pairRanks = [...rankCounts.entries()].filter(([, v]) => v >= 2).map(([k]) => k);
  if (pairRanks.length) parts.push(`pair of ${pairRanks[0]}s`);

  // 15s in the 4-card hand
  let fifteenCount = 0;
  for (let sz = 2; sz <= 4; sz++) {
    for (const combo of getCombinations(values, sz)) {
      if (combo.reduce((a, b) => a + b, 0) === 15) fifteenCount++;
    }
  }
  if (fifteenCount > 0) parts.push(`${fifteenCount} fifteen${fifteenCount > 1 ? "s" : ""}`);

  // Near-run
  const span = orders[orders.length - 1] - orders[0];
  const uniqueOrders = [...new Set(orders)];
  if (uniqueOrders.length >= 3 && span <= uniqueOrders.length) {
    parts.push("a potential run");
  }

  // Flush potential
  const suitCounts = new Map<string, number>();
  for (const s of suits) suitCounts.set(s, (suitCounts.get(s) ?? 0) + 1);
  const maxSuit = Math.max(...suitCounts.values());
  if (maxSuit === 4) parts.push("a flush");
  else if (maxSuit === 3) parts.push("3 cards of the same suit (flush potential)");

  const handDesc = parts.length > 0 ? `It contains ${parts.join(", ")}. ` : "";
  return `${handDesc}Average expected score with any starter: ~${avgScore} pts.`;
}

/** Explain what makes a discard good or bad for the crib. */
function describeCribImpact(discards: Card[], isDealer: boolean): string {
  const ranks = discards.map((c) => c.rank);
  const values = discards.map((c) => c.value);
  const tips: string[] = [];

  // 5s are great for the crib (combine with any 10-value for 15)
  if (ranks.includes("5")) {
    tips.push(
      `A 5 is extremely valuable in ${isDealer ? "your" : "the opponent's"} crib — it pairs with any 10-value card (10, J, Q, K) to make 15.`,
    );
  }

  // Two cards that sum to 5 or 10 or 15 are dangerous to give away
  const sum = values[0] + values[1];
  if (sum === 15) {
    tips.push(
      isDealer
        ? "These two cards sum to 15 — sending them to your crib gives you 2 guaranteed points there."
        : "These two sum to 15, giving the opponent 2 free points in their crib. Consider if you can afford this.",
    );
  } else if (sum === 5) {
    tips.push(
      isDealer
        ? "These two sum to 5, which combines well with a 10-value starter to score 15 in your crib."
        : "These two sum to 5 — if a 10-value starter is cut, the opponent gets an easy 15 in their crib.",
    );
  } else if (sum === 10) {
    tips.push(
      isDealer
        ? "These two sum to 10, which is useful in your crib if a 5 appears."
        : "These two sum to 10 — dangerous to give away since a 5-starter makes them score 15 in the opponent's crib.",
    );
  }

  // Paired discards
  if (ranks[0] === ranks[1]) {
    tips.push(
      isDealer
        ? `Discarding a pair of ${ranks[0]}s to your crib gives you 2 points there, and if another ${ranks[0]} comes up as the starter it becomes 6.`
        : `Discarding a pair of ${ranks[0]}s gives the opponent guaranteed pair points in their crib.`,
    );
  }

  // Low connectors (good for runs in crib)
  const orders = discards.map((c) => c.order).sort((a, b) => a - b);
  if (orders[1] - orders[0] <= 2 && orders[0] <= 8) {
    tips.push(
      isDealer
        ? "These cards are close in rank, which improves your crib's run potential."
        : "These cards are close in rank — they give the opponent's crib a better chance of forming a run.",
    );
  }

  return tips.length > 0 ? tips.join(" ") : "";
}

export interface DiscardHint {
  cards: Card[];
  explanation: string;
  /** All options ranked, for showing alternatives */
  allOptions: Array<{ cards: Card[]; score: number; summary: string }>;
}

export function getBestDiscard(
  hand: Card[],
  isDealer: boolean,
  difficulty: Difficulty,
): DiscardHint {
  if (difficulty === "easy") {
    const indices: number[] = [];
    while (indices.length < 2) {
      const r = Math.floor(Math.random() * hand.length);
      if (!indices.includes(r)) indices.push(r);
    }
    return {
      cards: [hand[indices[0]], hand[indices[1]]],
      explanation: "Easy mode: random discard.",
      allOptions: [],
    };
  }

  const possibleDiscards = getCombinations(hand, 2);
  const scored: Array<{ cards: Card[]; score: number; summary: string }> = [];

  for (const discards of possibleDiscards) {
    const kept = hand.filter((c) => !discards.find((d) => d.id === c.id));
    let expectedScore = 0;

    if (difficulty === "medium") {
      expectedScore = scoreHand(kept, kept[0], false).total;
    } else {
      // Hard: average over all starter ranks, factor in crib
      let total = 0;
      for (const rank of ALL_RANKS) {
        const starter = makeDummyStarter(rank);
        total += scoreHand(kept, starter, false).total;
        const cribScore =
          scoreHand([...discards, starter, starter], starter, true).total * 0.2;
        if (isDealer) total += cribScore;
        else total -= cribScore;
      }
      expectedScore = total / ALL_RANKS.length;
    }

    const keptDesc = describeKeptHand(kept);
    const cribDesc = describeCribImpact(discards, isDealer);
    const discardNames = discards.map((c) => `${c.rank}♠`.replace("♠", c.suit[0].toUpperCase())).join(" & ");

    scored.push({
      cards: discards,
      score: expectedScore,
      summary: `Discard ${discardNames}: keeps a hand averaging ~${expectedScore.toFixed(1)} pts. ${keptDesc}${cribDesc ? " Crib note: " + cribDesc : ""}`,
    });
  }

  scored.sort((a, b) => b.score - a.score);
  const best = scored[0];
  const kept = hand.filter((c) => !best.cards.find((d) => d.id === c.id));

  const handDesc = describeKeptHand(kept);
  const cribDesc = describeCribImpact(best.cards, isDealer);
  const dealerNote = isDealer
    ? "As dealer, the crib is yours — sending good cards there helps you."
    : "As non-dealer, the crib goes to the opponent — avoid sending them strong combinations.";

  const explanation = [
    `Best discard: ${best.cards.map((c) => c.rank).join(" & ")}.`,
    handDesc,
    cribDesc,
    dealerNote,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    cards: best.cards,
    explanation,
    allOptions: scored.slice(0, 3), // top 3 alternatives
  };
}

export interface PeggingHint {
  card: Card | null;
  explanation: string;
  allOptions: Array<{ card: Card; score: number; summary: string }>;
}

export function getBestPeggingCard(
  hand: Card[],
  peggingCards: Card[],
  currentTotal: number,
  difficulty: Difficulty,
): PeggingHint {
  const validCards = hand.filter((c) => currentTotal + c.value <= 31);

  if (validCards.length === 0) {
    return {
      card: null,
      explanation:
        "No card you hold can be played without exceeding 31. Say \"Go\" — your opponent plays what they can, and whoever plays last scores 1 point (or 2 for hitting exactly 31). The count then resets to 0.",
      allOptions: [],
    };
  }

  if (difficulty === "easy") {
    const randomCard = validCards[Math.floor(Math.random() * validCards.length)];
    return {
      card: randomCard,
      explanation: "Easy mode: random valid card.",
      allOptions: [],
    };
  }

  const lastCard = peggingCards.length > 0 ? peggingCards[peggingCards.length - 1] : null;

  const scoredOptions: Array<{ card: Card; score: number; summary: string }> = [];

  for (const card of validCards) {
    const newTotal = currentTotal + card.value;
    const simulatedPile = [...peggingCards, card];
    const immediateScores = scorePegging(simulatedPile);
    const immediatePoints = immediateScores.reduce((s, x) => s + x.points, 0);

    let defensivePenalty = 0;
    const defensiveNotes: string[] = [];

    if (difficulty === "hard") {
      // Leaving 5, 14, or 21 lets opponent score 15 or 31 easily
      if (newTotal === 5) {
        defensivePenalty += 1.5;
        defensiveNotes.push(
          `leaves the total at 5 — opponent can play a 10-value card to make 15 and score 2 pts`,
        );
      } else if (newTotal === 14) {
        defensivePenalty += 1.5;
        defensiveNotes.push(
          `leaves the total at 14 — opponent can play an Ace to make 15 and score 2 pts`,
        );
      } else if (newTotal === 21) {
        defensivePenalty += 1.5;
        defensiveNotes.push(
          `leaves the total at 21 — opponent can play a 10-value card to make 31 and score 2 pts`,
        );
      } else if (newTotal === 10) {
        defensivePenalty += 0.5;
        defensiveNotes.push(
          `leaves the total at 10 — opponent can play a 5 to make 15`,
        );
      } else if (newTotal === 16) {
        defensivePenalty += 0.5;
        defensiveNotes.push(
          `leaves the total at 16 — opponent can play a 5 to make 21, then work toward 31`,
        );
      }

      // Leaving a rank that pairs our own card (opponent makes a pair)
      if (lastCard && card.rank === lastCard.rank) {
        // We're already getting pair points — but we might set up a pair royal
        // This is actually good for us (we already score it), flag no penalty
      }
    }

    // Build reason string for immediate points
    const immediateReasons: string[] = [];
    for (const s of immediateScores) {
      if (s.name === "Fifteen") immediateReasons.push(`makes the total 15 (+2 pts)`);
      else if (s.name === "Thirty-One") immediateReasons.push(`hits exactly 31 (+2 pts)`);
      else if (s.name === "Pair") immediateReasons.push(`pairs the last card (+2 pts)`);
      else if (s.name === "Pair Royal") immediateReasons.push(`makes three of a kind (+6 pts)`);
      else if (s.name === "Double Pair Royal") immediateReasons.push(`makes four of a kind (+12 pts)`);
      else if (s.name.startsWith("Run")) immediateReasons.push(`completes a ${s.name.toLowerCase()} (+${s.points} pts)`);
    }

    const netScore = immediatePoints - defensivePenalty;

    // Build summary
    const parts: string[] = [];
    if (immediateReasons.length > 0) {
      parts.push(`Scores immediately: ${immediateReasons.join(", ")}.`);
    }
    if (defensiveNotes.length > 0) {
      parts.push(`Risk: ${defensiveNotes.join("; ")}.`);
    }
    if (immediateReasons.length === 0 && defensiveNotes.length === 0) {
      parts.push(`Safe play — total becomes ${newTotal}, no easy reply for opponent.`);
    }
    if (newTotal >= 25 && newTotal < 31) {
      parts.push(`Total ${newTotal} is close to 31 — opponent may be forced to "Go".`);
    }

    scoredOptions.push({
      card,
      score: netScore,
      summary: `Play ${card.rank} (total → ${newTotal}): ${parts.join(" ")}`,
    });
  }

  scoredOptions.sort((a, b) => b.score - a.score);
  const best = scoredOptions[0];
  const newTotal = currentTotal + best.card.value;

  // Build full explanation for the best card
  const lines: string[] = [];
  const immediateScores = scorePegging([...peggingCards, best.card]);
  const immediatePoints = immediateScores.reduce((s, x) => s + x.points, 0);

  if (immediatePoints > 0) {
    const reasons = immediateScores.map((s) => {
      if (s.name === "Fifteen") return "makes the total exactly 15 for 2 points";
      if (s.name === "Thirty-One") return "hits exactly 31 for 2 points";
      if (s.name === "Pair") return "pairs the last card for 2 points";
      if (s.name === "Pair Royal") return "makes three of a kind for 6 points";
      if (s.name === "Double Pair Royal") return "makes four of a kind for 12 points";
      if (s.name.startsWith("Run")) return `completes a ${s.name.toLowerCase()} for ${s.points} points`;
      return s.name;
    });
    lines.push(`Play ${best.card.rank}: it ${reasons.join(" and ")}.`);
  } else {
    lines.push(`Play ${best.card.rank} (total → ${newTotal}).`);
  }

  // Add defensive reasoning if relevant
  if (difficulty === "hard") {
    const safeNote =
      newTotal !== 5 && newTotal !== 14 && newTotal !== 21 && newTotal !== 10
        ? `The total ${newTotal} doesn't leave an obvious scoring reply for your opponent.`
        : "";
    if (safeNote) lines.push(safeNote);
  }

  // General pegging tip based on total
  if (newTotal < 15) {
    lines.push(
      "With the total still under 15, you're in the early part of the sequence — saving high-value cards for later gives you more flexibility.",
    );
  } else if (newTotal > 21 && newTotal < 31) {
    lines.push(
      `At ${newTotal}, the count is high — your opponent may be unable to play and have to say "Go", giving you a point.`,
    );
  }

  // Show top alternatives if there are meaningfully different options
  const hasAlternatives =
    scoredOptions.length > 1 &&
    scoredOptions[1].score >= scoredOptions[0].score - 1;

  return {
    card: best.card,
    explanation: lines.join(" "),
    allOptions: hasAlternatives ? scoredOptions.slice(0, 3) : [],
  };
}
