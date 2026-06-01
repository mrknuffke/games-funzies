import { GoogleGenAI } from "@google/genai";
import type { Card } from "./deck";
import type { GamePhase, Difficulty } from "../store/gameStore";

const MODEL = "gemini-2.0-flash";

let ai: GoogleGenAI | null = null;

function getAI(): GoogleGenAI {
  if (!ai) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY not configured. Add it to a .env file.");
    }
    ai = new GoogleGenAI({ apiKey: key });
  }
  return ai;
}

function formatCard(c: Card): string {
  const suitSymbol = { hearts: "♥", diamonds: "♦", clubs: "♣", spades: "♠" }[c.suit];
  return `${c.rank}${suitSymbol}`;
}

function formatCards(cards: Card[]): string {
  if (cards.length === 0) return "(none)";
  return cards.map(formatCard).join(", ");
}

export interface GameContext {
  phase: GamePhase;
  difficulty: Difficulty;
  playerScore: number;
  aiScore: number;
  dealer: "player" | "ai";
  playerHand: Card[];
  aiHand: Card[];
  crib: Card[];
  starterCard: Card | null;
  peggingCards: Card[];
  peggingHistory: Card[];
  peggingTotal: number;
  peggingTurn: "player" | "ai";
  playerGo: boolean;
  aiGo: boolean;
  showPhase: "player" | "ai" | "crib" | null;
}

function buildSystemPrompt(ctx: GameContext): string {
  const lines: string[] = [];

  lines.push("You are a cribbage coach embedded in a cribbage game app. Answer the player's question about cribbage strategy, rules, or the current game state.");
  lines.push("Be concise (2-4 sentences max) but specific. Reference the actual cards and scores when relevant.");
  lines.push("If the player asks what to do, explain WHY — what scoring combinations are at play, what risks exist, and what the strategic tradeoff is.");
  lines.push("Use card notation like 5♥, J♠, etc.");
  lines.push("");
  lines.push("=== CURRENT GAME STATE ===");
  lines.push(`Phase: ${ctx.phase}`);
  lines.push(`Score — You: ${ctx.playerScore}, AI: ${ctx.aiScore} (first to 121 wins)`);
  lines.push(`Dealer this round: ${ctx.dealer === "player" ? "Player" : "AI"}`);
  lines.push(`Difficulty: ${ctx.difficulty}`);

  if (ctx.playerHand.length > 0) {
    lines.push(`Your hand: ${formatCards(ctx.playerHand)}`);
  }

  if (ctx.starterCard) {
    lines.push(`Starter card: ${formatCard(ctx.starterCard)}`);
  }

  if (ctx.crib.length > 0) {
    lines.push(`Crib (${ctx.dealer === "player" ? "yours" : "AI's"}): ${ctx.crib.length} cards`);
  }

  if (ctx.phase === "pegging") {
    const unplayed = ctx.playerHand.filter(
      (c) => !ctx.peggingHistory.some((pc) => pc.id === c.id),
    );
    lines.push(`Pegging total: ${ctx.peggingTotal}`);
    lines.push(`Cards played this sequence: ${formatCards(ctx.peggingCards)}`);
    lines.push(`Your remaining cards: ${formatCards(unplayed)}`);
    lines.push(`Turn: ${ctx.peggingTurn === "player" ? "Yours" : "AI's"}`);
    if (ctx.playerGo) lines.push("You have said Go.");
    if (ctx.aiGo) lines.push("AI has said Go.");
  }

  if (ctx.phase === "show" && ctx.showPhase) {
    lines.push(`Currently scoring: ${ctx.showPhase === "player" ? "Your hand" : ctx.showPhase === "ai" ? "AI's hand" : "The crib"}`);
  }

  return lines.join("\n");
}

export async function askCribbageCoach(
  question: string,
  ctx: GameContext,
): Promise<string> {
  const genAI = getAI();

  const response = await genAI.models.generateContent({
    model: MODEL,
    contents: question,
    config: {
      systemInstruction: buildSystemPrompt(ctx),
      maxOutputTokens: 300,
      temperature: 0.3,
    },
  });

  return response.text?.trim() ?? "Sorry, I couldn't generate a response.";
}
