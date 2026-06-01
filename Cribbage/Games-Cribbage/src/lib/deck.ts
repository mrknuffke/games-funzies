export type Suit = "hearts" | "diamonds" | "clubs" | "spades";
export type Rank =
  | "A"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10"
  | "J"
  | "Q"
  | "K";

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
  value: number; // 1 for A, 2-10 for 2-10, 10 for J, Q, K
  order: number; // 1 for A, 2-10 for 2-10, 11 for J, 12 for Q, 13 for K (used for runs)
}

const SUITS: Suit[] = ["hearts", "diamonds", "clubs", "spades"];
const RANKS: Rank[] = [
  "A",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
];

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (let i = 0; i < RANKS.length; i++) {
      const rank = RANKS[i];
      let value = i + 1;
      if (value > 10) value = 10;
      deck.push({
        id: `${rank}-${suit}`,
        suit,
        rank,
        value,
        order: i + 1,
      });
    }
  }
  return deck;
}

export function shuffle(deck: Card[]): Card[] {
  const newDeck = [...deck];
  for (let i = newDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
  }
  return newDeck;
}

export function dealCards(
  deck: Card[],
  numCards: number,
): { hand: Card[]; remaining: Card[] } {
  return {
    hand: deck.slice(0, numCards),
    remaining: deck.slice(numCards),
  };
}
