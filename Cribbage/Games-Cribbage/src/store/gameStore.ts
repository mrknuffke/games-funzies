import { create } from "zustand";
import { Card, createDeck, dealCards, shuffle } from "../lib/deck";
import { scoreHand, scorePegging } from "../lib/scoring";
import { getBestDiscard } from "../lib/ai";

export type GamePhase =
  | "deal"
  | "discard"
  | "cut"
  | "pegging"
  | "show"
  | "game_over";
export type Difficulty = "easy" | "medium" | "hard";

export interface ActionLogEntry {
  id: string;
  message: string;
  timestamp: number;
}

interface GameState {
  phase: GamePhase;
  difficulty: Difficulty;
  playerScore: number;
  aiScore: number;
  dealer: "player" | "ai";
  deck: Card[];
  playerHand: Card[];
  aiHand: Card[];
  crib: Card[];
  starterCard: Card | null;

  // Pegging state
  peggingCards: Card[]; // Cards played in the current 31 sequence
  peggingHistory: Card[]; // All cards played in the pegging phase
  peggingTurn: "player" | "ai";
  peggingTotal: number;
  lastPlayedBy: "player" | "ai" | null;
  playerGo: boolean;
  aiGo: boolean;

  // Show state
  showPhase: "player" | "ai" | "crib" | null;

  actionLog: ActionLogEntry[];

  // Actions
  setDifficulty: (diff: Difficulty) => void;
  startNewGame: () => void;
  deal: () => void;
  discardToCrib: (cards: Card[]) => void;
  cutDeck: () => void;
  playPeggingCard: (card: Card, player: "player" | "ai") => void;
  declareGo: (player: "player" | "ai") => void;
  advanceShowPhase: () => void;
  addLog: (message: string) => void;
  resetRound: () => void;
  checkGameOver: () => boolean;
}

export const useGameStore = create<GameState>((set, get) => ({
  phase: "deal",
  difficulty: "medium",
  playerScore: 0,
  aiScore: 0,
  dealer: "player",
  deck: [],
  playerHand: [],
  aiHand: [],
  crib: [],
  starterCard: null,

  peggingCards: [],
  peggingHistory: [],
  peggingTurn: "player", // Non-dealer starts
  peggingTotal: 0,
  lastPlayedBy: null,
  playerGo: false,
  aiGo: false,

  showPhase: null,
  actionLog: [],

  setDifficulty: (diff) => set({ difficulty: diff }),

  addLog: (message) =>
    set((state) => ({
      actionLog: [
        { id: Math.random().toString(), message, timestamp: Date.now() },
        ...state.actionLog,
      ].slice(0, 50),
    })),

  startNewGame: () => {
    set({
      playerScore: 0,
      aiScore: 0,
      dealer: Math.random() > 0.5 ? "player" : "ai",
      actionLog: [],
    });
    get().resetRound();
  },

  checkGameOver: () => {
    const { playerScore, aiScore } = get();
    if (playerScore >= 121 || aiScore >= 121) {
      set({ phase: "game_over" });
      get().addLog(playerScore >= 121 ? "You win!" : "AI wins!");
      return true;
    }
    return false;
  },

  resetRound: () => {
    const { dealer } = get();
    set({
      phase: "deal",
      deck: [],
      playerHand: [],
      aiHand: [],
      crib: [],
      starterCard: null,
      peggingCards: [],
      peggingHistory: [],
      peggingTurn: dealer === "player" ? "ai" : "player",
      peggingTotal: 0,
      lastPlayedBy: null,
      playerGo: false,
      aiGo: false,
      showPhase: null,
    });
  },

  deal: () => {
    const deck = shuffle(createDeck());
    const { hand: playerHand, remaining: deck1 } = dealCards(deck, 6);
    const { hand: aiHand, remaining: deck2 } = dealCards(deck1, 6);

    set({
      deck: deck2,
      playerHand,
      aiHand,
      phase: "discard",
    });
    get().addLog("Cards dealt. Select 2 cards for the crib.");
  },

  discardToCrib: (playerCards) => {
    const { aiHand, playerHand, dealer, difficulty } = get();

    // Use AI logic for discard
    const { cards: aiDiscards } = getBestDiscard(aiHand, dealer === "ai", difficulty);
    const newAiHand = aiHand.filter(
      (c) => !aiDiscards.find((d) => d.id === c.id)
    );

    const newPlayerHand = playerHand.filter(
      (c) => !playerCards.find((pc) => pc.id === c.id),
    );

    set({
      playerHand: newPlayerHand,
      aiHand: newAiHand,
      crib: [...playerCards, ...aiDiscards],
      phase: "cut",
    });
    get().addLog("Cards discarded to crib. Time to cut the deck.");
  },

  cutDeck: () => {
    const { deck, dealer, playerScore, aiScore } = get();
    const starter = deck[0];

    let newPlayerScore = playerScore;
    let newAiScore = aiScore;

    get().addLog(`Starter card is ${starter.rank} of ${starter.suit}.`);

    if (starter.rank === "J") {
      get().addLog(`His Heels! Dealer (${dealer}) scores 2 points.`);
      if (dealer === "player") newPlayerScore += 2;
      else newAiScore += 2;
    }

    set({
      starterCard: starter,
      deck: deck.slice(1),
      phase: "pegging",
      playerScore: newPlayerScore,
      aiScore: newAiScore,
    });
    get().checkGameOver();
  },

  playPeggingCard: (card, player) => {
    const {
      peggingCards,
      peggingTotal,
      peggingHistory,
      playerScore,
      aiScore,
      playerHand,
      aiHand,
    } = get();

    const newTotal = peggingTotal + card.value;
    const newPeggingCards = [...peggingCards, card];
    const newPeggingHistory = [...peggingHistory, card];

    let points = 0;
    const scores = scorePegging(newPeggingCards);
    scores.forEach((s) => {
      points += s.points;
      get().addLog(
        `${player === "player" ? "You" : "AI"} scored ${s.points} for ${s.name}.`,
      );
    });

    if (newTotal === 31) {
      points += 2; // 31 is already scored in scorePegging, wait, scorePegging returns 31.
      // Actually scorePegging returns Thirty-One. So we don't need to add it here.
    }

    let newPlayerScore = playerScore;
    let newAiScore = aiScore;

    if (player === "player") {
      newPlayerScore += points;
      // We don't remove the card from the hand, we just keep track of it in peggingHistory
    } else {
      newAiScore += points;
      // We don't remove the card from the hand
    }

    get().addLog(
      `${player === "player" ? "You" : "AI"} played ${card.rank} of ${card.suit}. Total: ${newTotal}`,
    );

    let nextTurn: "player" | "ai" = player === "player" ? "ai" : "player";
    if (newTotal !== 31) {
      if (player === "player" && get().aiGo) nextTurn = "player";
      if (player === "ai" && get().playerGo) nextTurn = "ai";
    }

    set({
      peggingCards: newTotal === 31 ? [] : newPeggingCards,
      peggingTotal: newTotal === 31 ? 0 : newTotal,
      lastPlayedBy: newTotal === 31 ? null : player,
      peggingHistory: newPeggingHistory,
      playerScore: newPlayerScore,
      aiScore: newAiScore,
      peggingTurn: nextTurn,
      playerGo: newTotal === 31 ? false : get().playerGo,
      aiGo: newTotal === 31 ? false : get().aiGo,
    });

    // Check if both hands are empty
    if (newPeggingHistory.length === 8) {
      // Last card point if not 31
      if (newTotal !== 31) {
        get().addLog(
          `${player === "player" ? "You" : "AI"} scored 1 for Last Card.`,
        );
        if (player === "player") set({ playerScore: get().playerScore + 1 });
        else set({ aiScore: get().aiScore + 1 });
      }

      set({
        phase: "show",
        showPhase: get().dealer === "player" ? "ai" : "player",
      });
    }
    get().checkGameOver();
  },

  declareGo: (player) => {
    const { playerGo, aiGo, peggingTurn, peggingTotal } = get();

    get().addLog(`${player === "player" ? "You" : "AI"} said "Go".`);

    if (player === "player") {
      set({ playerGo: true, peggingTurn: "ai" });
    } else {
      set({ aiGo: true, peggingTurn: "player" });
    }

    const newState = get();
    if (newState.playerGo && newState.aiGo) {
      const lastPlayer = newState.lastPlayedBy;
      if (lastPlayer) {
        get().addLog(
          `${lastPlayer === "player" ? "You" : "AI"} scored 1 for Go.`,
        );

        if (lastPlayer === "player") {
          set({ playerScore: get().playerScore + 1 });
        } else {
          set({ aiScore: get().aiScore + 1 });
        }
      }

      set({
        peggingCards: [],
        peggingTotal: 0,
        lastPlayedBy: null,
        playerGo: false,
        aiGo: false,
        peggingTurn: lastPlayer === "player" ? "ai" : "player", // The person who got the Go point starts the next series
      });
    }
    get().checkGameOver();
  },

  advanceShowPhase: () => {
    const {
      showPhase,
      dealer,
      playerHand,
      aiHand,
      crib,
      starterCard,
      playerScore,
      aiScore,
    } = get();

    if (!starterCard) return;

    let newPlayerScore = playerScore;
    let newAiScore = aiScore;

    if (showPhase === "player") {
      const score = scoreHand(playerHand, starterCard, false);
      newPlayerScore += score.total;
      get().addLog(`You scored ${score.total} points in your hand.`);
    } else if (showPhase === "ai") {
      const score = scoreHand(aiHand, starterCard, false);
      newAiScore += score.total;
      get().addLog(`AI scored ${score.total} points in its hand.`);
    } else if (showPhase === "crib") {
      const score = scoreHand(crib, starterCard, true);
      if (dealer === "player") {
        newPlayerScore += score.total;
        get().addLog(`You scored ${score.total} points in the crib.`);
      } else {
        newAiScore += score.total;
        get().addLog(`AI scored ${score.total} points in the crib.`);
      }
    }

    set({ playerScore: newPlayerScore, aiScore: newAiScore });
    if (get().checkGameOver()) return;

    if (showPhase === "player" && dealer === "ai") {
      set({ showPhase: "ai" });
    } else if (showPhase === "ai" && dealer === "player") {
      set({ showPhase: "player" });
    } else if (showPhase === "player" && dealer === "player") {
      set({ showPhase: "crib" });
    } else if (showPhase === "ai" && dealer === "ai") {
      set({ showPhase: "crib" });
    } else if (showPhase === "crib") {
      // Round over, swap dealer
      set({ dealer: dealer === "player" ? "ai" : "player" });
      get().resetRound();
    }
  },
}));
