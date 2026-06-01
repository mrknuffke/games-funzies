import { useEffect, useState } from "react";
import { useGameStore } from "../store/gameStore";
import { Card as CardType } from "../lib/deck";
import { Card } from "./Card";
import { Board } from "./Board";
import { ActionLog } from "./ActionLog";
import { getBestDiscard, getBestPeggingCard } from "../lib/ai";
import { scoreHand } from "../lib/scoring";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, BookOpen, ChevronRight } from "lucide-react";
import { Tooltip } from "./Tooltip";

interface GameProps {
  onShowRules: () => void;
}

// Per-phase instructions shown in the banner
const PHASE_INFO: Record<string, { title: string; instruction: string }> = {
  deal: {
    title: "New Round",
    instruction: "Click \"Deal Cards\" to start the round.",
  },
  discard: {
    title: "The Discard",
    instruction:
      "Select 2 cards from your hand to send to the Crib, then click \"Discard to Crib\". Keep cards that form 15s, pairs, or runs.",
  },
  cut: {
    title: "Cut the Deck",
    instruction:
      "Click \"Cut Deck\" to reveal the Starter card. It will be used by both players during scoring.",
  },
  pegging: {
    title: "The Play (Pegging)",
    instruction:
      "Take turns playing one card. Keep the running total at or under 31. Score for 15s, 31s, pairs, and runs.",
  },
  show: {
    title: "The Show",
    instruction:
      "Hands are now scored with the Starter card. Non-dealer counts first, then dealer, then the Crib.",
  },
  game_over: {
    title: "Game Over",
    instruction: "The game has ended!",
  },
};

export function Game({ onShowRules }: GameProps) {
  const {
    phase,
    difficulty,
    playerScore,
    aiScore,
    dealer,
    playerHand,
    aiHand,
    crib,
    starterCard,
    peggingCards,
    peggingHistory,
    peggingTotal,
    peggingTurn,
    playerGo,
    aiGo,
    showPhase,
    deal,
    discardToCrib,
    cutDeck,
    playPeggingCard,
    declareGo,
    advanceShowPhase,
    startNewGame,
    addLog,
  } = useGameStore();

  const [selectedDiscards, setSelectedDiscards] = useState<string[]>([]);

  // Player Auto-Go Logic (when out of cards)
  useEffect(() => {
    if (phase === "pegging" && peggingTurn === "player" && !playerGo) {
      const unplayedPlayerCards = playerHand.filter(
        (c) => !peggingHistory.some((pc) => pc.id === c.id),
      );
      if (unplayedPlayerCards.length === 0) {
        const timer = setTimeout(() => {
          declareGo("player");
        }, 500);
        return () => clearTimeout(timer);
      }
    }
  }, [phase, peggingTurn, playerGo, playerHand, peggingHistory, declareGo]);

  // AI Turn Logic
  useEffect(() => {
    if (phase === "pegging" && peggingTurn === "ai" && !aiGo) {
      const timer = setTimeout(() => {
        const unplayedAiCards = aiHand.filter(
          (c) => !peggingHistory.some((pc) => pc.id === c.id),
        );
        const { card: bestCard } = getBestPeggingCard(
          unplayedAiCards,
          peggingCards,
          peggingTotal,
          difficulty,
        );
        if (bestCard) {
          playPeggingCard(bestCard, "ai");
        } else {
          declareGo("ai");
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [
    phase,
    peggingTurn,
    aiGo,
    aiHand,
    peggingHistory,
    peggingCards,
    peggingTotal,
    difficulty,
    playPeggingCard,
    declareGo,
  ]);

  const handleCardClick = (card: CardType) => {
    if (phase === "discard") {
      if (selectedDiscards.includes(card.id)) {
        setSelectedDiscards(selectedDiscards.filter((id) => id !== card.id));
      } else if (selectedDiscards.length < 2) {
        setSelectedDiscards([...selectedDiscards, card.id]);
      }
    } else if (phase === "pegging" && peggingTurn === "player" && !playerGo) {
      if (peggingTotal + card.value <= 31) {
        playPeggingCard(card, "player");
      } else {
        addLog(`Cannot play ${card.rank}. Total would exceed 31.`);
      }
    }
  };

  const handleDiscardConfirm = () => {
    if (selectedDiscards.length === 2) {
      const cardsToDiscard = playerHand.filter((c) =>
        selectedDiscards.includes(c.id),
      );
      discardToCrib(cardsToDiscard);
      setSelectedDiscards([]);
    }
  };

  const handleGo = () => {
    if (phase === "pegging" && peggingTurn === "player" && !playerGo) {
      const unplayedCards = playerHand.filter(
        (c) => !peggingHistory.some((pc) => pc.id === c.id),
      );
      const validCards = unplayedCards.filter(
        (c) => peggingTotal + c.value <= 31,
      );
      if (validCards.length > 0) {
        addLog(`You can still play a card!`);
      } else {
        declareGo("player");
      }
    }
  };

  const getHint = () => {
    if (phase === "discard") {
      const { cards, explanation, allOptions } = getBestDiscard(
        playerHand,
        dealer === "player",
        difficulty,
      );
      addLog(`💡 HINT — Discard: ${cards.map((c) => c.rank).join(" & ")}`);
      addLog(explanation);
      if (allOptions.length > 1) {
        addLog("── Other options ──");
        for (const opt of allOptions.slice(1)) {
          addLog(opt.summary);
        }
      }
    } else if (phase === "pegging" && peggingTurn === "player") {
      const unplayedCards = playerHand.filter(
        (c) => !peggingHistory.some((pc) => pc.id === c.id),
      );
      const { card, explanation, allOptions } = getBestPeggingCard(
        unplayedCards,
        peggingCards,
        peggingTotal,
        difficulty,
      );
      if (card) {
        addLog(`💡 HINT — Play: ${card.rank}`);
      } else {
        addLog(`💡 HINT — Say "Go"`);
      }
      addLog(explanation);
      if (allOptions.length > 1) {
        addLog("── Other options ──");
        for (const opt of allOptions.slice(1)) {
          addLog(opt.summary);
        }
      }
    }
  };

  const phaseInfo = PHASE_INFO[phase] ?? PHASE_INFO.deal;

  // Is it currently the player's turn to act?
  const isPlayerTurn =
    (phase === "deal") ||
    (phase === "discard") ||
    (phase === "cut") ||
    (phase === "pegging" && peggingTurn === "player" && !playerGo);

  const showHintButton =
    phase === "discard" ||
    (phase === "pegging" && peggingTurn === "player");

  return (
    <div className="flex w-full h-screen bg-[#1a3a2a] text-white overflow-hidden font-sans">
      {/* Main Game Area */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-3 bg-[#142e20] border-b border-[#2d5a3d]">
          {/* Board */}
          <div className="flex-1">
            <Board />
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-3 ml-4 flex-shrink-0">
            {/* Difficulty */}
            <div className="flex flex-col gap-1">
              <div className="text-xs text-green-400 font-bold uppercase tracking-widest text-center">
                Difficulty
              </div>
              <div className="flex gap-1">
                {(["easy", "medium", "hard"] as const).map((d) => (
                  <button
                    key={d}
                    onClick={() => useGameStore.getState().setDifficulty(d)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-all ${
                      difficulty === d
                        ? "bg-amber-500 text-black shadow-[0_0_8px_rgba(245,158,11,0.5)]"
                        : "bg-[#1e4a30] text-green-300 hover:bg-[#255e3b] border border-[#2d5a3d]"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="w-px h-10 bg-[#2d5a3d]" />

            <button
              onClick={onShowRules}
              className="flex items-center gap-1.5 px-3 py-2 bg-[#1e4a30] hover:bg-[#255e3b] text-green-300 rounded-lg font-semibold text-sm transition-colors border border-[#2d5a3d]"
              title="How to Play"
            >
              <BookOpen size={15} />
              Rules
            </button>
            <button
              onClick={() => {
                if (window.confirm("Restart the game?")) {

                  startNewGame();
                }
              }}
              className="flex items-center gap-1.5 px-3 py-2 bg-[#3a1a1a] hover:bg-[#4a2222] text-red-300 rounded-lg font-semibold text-sm transition-colors border border-[#5a2d2d]"
              title="Restart Game"
            >
              <RotateCcw size={15} />
              Restart
            </button>
          </div>
        </div>

        {/* Phase instruction banner */}
        <AnimatePresence mode="wait">
          <motion.div
            key={phase + (peggingTurn ?? "")}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className={`px-6 py-2.5 flex items-center gap-3 border-b ${
              isPlayerTurn
                ? "bg-[#1a3d28] border-[#2d6a3d]"
                : "bg-[#1a2a3d] border-[#2d3d6a]"
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full flex-shrink-0 animate-pulse ${
                isPlayerTurn ? "bg-green-400" : "bg-blue-400"
              }`}
            />
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-xs font-black uppercase tracking-widest ${
                  isPlayerTurn ? "text-green-400" : "text-blue-400"
                }`}
              >
                {phaseInfo.title}
              </span>
              <span className="text-xs text-gray-400">—</span>
              <span className="text-xs text-gray-200">
                {phase === "pegging" && peggingTurn === "ai" && !aiGo
                  ? "AI is thinking..."
                  : phaseInfo.instruction}
              </span>
            </div>
            {phase === "pegging" && (
              <div className="ml-auto flex-shrink-0 text-xs">
                <span className="text-gray-400">Dealer: </span>
                <span className="font-bold text-amber-400">
                  {dealer === "player" ? "You" : "AI"}
                </span>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Game table */}
        <div className="flex-1 flex flex-col px-6 py-4 overflow-hidden">

          {/* AI Hand */}
          <div className="flex flex-col items-center mb-2">
            <div className="text-xs text-gray-500 uppercase tracking-widest mb-2 font-bold">
              AI's Hand
              {phase === "pegging" && peggingTurn === "ai" && !aiGo && (
                <span className="ml-2 text-blue-400 animate-pulse">● thinking…</span>
              )}
            </div>
            <div className="flex justify-center gap-3">
              <AnimatePresence>
                {aiHand
                  .filter(
                    (c) =>
                      !peggingHistory.some((pc) => pc.id === c.id) ||
                      phase === "show",
                  )
                  .map((card) => (
                    <Card
                      key={card.id}
                      card={card}
                      faceDown={phase !== "show"}
                    />
                  ))}
              </AnimatePresence>
              {aiHand.length === 0 && phase !== "deal" && (
                <div className="text-gray-600 italic text-sm self-center">No cards</div>
              )}
            </div>
          </div>

          {/* Center zone */}
          <div className="flex-1 flex items-center justify-center gap-12">

            {/* Starter */}
            <div className="flex flex-col items-center gap-2">
              <Tooltip text="Cut from the deck after discarding. Used by both players during scoring.">
                <div className="text-xs text-gray-400 uppercase tracking-widest font-bold cursor-help">
                  Starter
                </div>
              </Tooltip>
              {starterCard ? (
                <Card card={starterCard} />
              ) : (
                <div className="w-24 h-36 border-2 border-dashed border-[#2d5a3d] rounded-xl flex items-center justify-center text-[#2d5a3d] text-xs">
                  Deck
                </div>
              )}
            </div>

            {/* Pegging pile */}
            <div className="flex flex-col items-center gap-2">
              <Tooltip text="Players alternate playing cards here. Total cannot exceed 31. Score for 15s, 31s, pairs, and runs.">
                <div className="text-xs text-gray-400 uppercase tracking-widest font-bold cursor-help">
                  Running Total
                </div>
              </Tooltip>
              <div
                className={`text-4xl font-black transition-colors ${
                  peggingTotal === 15 || peggingTotal === 31
                    ? "text-amber-400"
                    : peggingTotal >= 25
                    ? "text-red-400"
                    : "text-white"
                }`}
              >
                {peggingTotal}
              </div>
              <div className="relative w-40 h-28 flex items-center justify-center">
                <AnimatePresence>
                  {peggingCards.map((card, i) => (
                    <motion.div
                      key={card.id}
                      initial={{ scale: 0, x: -50, rotate: -20 }}
                      animate={{
                        scale: 0.8,
                        x: i * 18 - 36,
                        rotate: i * 6 - 12,
                      }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      className="absolute"
                      style={{ zIndex: i }}
                    >
                      <Card card={card} />
                    </motion.div>
                  ))}
                </AnimatePresence>
                {peggingCards.length === 0 && phase === "pegging" && (
                  <div className="text-gray-600 italic text-xs">Play a card</div>
                )}
              </div>
            </div>

            {/* Crib */}
            <div className="flex flex-col items-center gap-2">
              <Tooltip text="Both players discard 2 cards here. The dealer scores it at the end of the round.">
                <div className="text-xs text-gray-400 uppercase tracking-widest font-bold cursor-help">
                  Crib{" "}
                  <span
                    className={`${
                      dealer === "player" ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    ({dealer === "player" ? "Yours" : "AI's"})
                  </span>
                </div>
              </Tooltip>
              <div className="relative w-24 h-36">
                {crib.map((card, i) => (
                  <div
                    key={card.id}
                    className="absolute"
                    style={{ left: i * 5, top: i * 5 }}
                  >
                    <Card
                      card={card}
                      faceDown={phase !== "show" || showPhase !== "crib"}
                    />
                  </div>
                ))}
                {crib.length === 0 && (
                  <div className="w-24 h-36 border-2 border-dashed border-[#2d5a3d] rounded-xl" />
                )}
              </div>
              {crib.length > 0 && (
                <div className="text-xs text-gray-500">{crib.length}/4 cards</div>
              )}
            </div>
          </div>

          {/* Player Hand */}
          <div className="flex flex-col items-center mb-2">
            <div className="text-xs text-green-400 uppercase tracking-widest mb-2 font-bold">
              Your Hand
              {phase === "discard" && (
                <span className="ml-2 text-amber-400">
                  — select {2 - selectedDiscards.length} more to discard
                </span>
              )}
              {phase === "pegging" && peggingTurn === "player" && !playerGo && (
                <span className="ml-2 text-green-300 animate-pulse">● your turn</span>
              )}
            </div>
            <div className="flex justify-center gap-3">
              <AnimatePresence>
                {playerHand
                  .filter(
                    (c) =>
                      !peggingHistory.some((pc) => pc.id === c.id) ||
                      phase === "show",
                  )
                  .map((card) => {
                    const isPlayed = peggingHistory.some(
                      (c) => c.id === card.id,
                    );
                    const wouldExceed31 =
                      phase === "pegging" && peggingTotal + card.value > 31;
                    return (
                      <Card
                        key={card.id}
                        card={card}
                        selected={selectedDiscards.includes(card.id)}
                        onClick={() => handleCardClick(card)}
                        disabled={
                          isPlayed ||
                          (phase === "pegging" &&
                            (peggingTurn !== "player" ||
                              playerGo ||
                              wouldExceed31)) ||
                          phase === "show" ||
                          phase === "game_over"
                        }
                        dimmed={wouldExceed31 && phase === "pegging" && peggingTurn === "player"}
                        className={isPlayed ? "opacity-25 translate-y-4" : ""}
                      />
                    );
                  })}
              </AnimatePresence>
              {playerHand.length === 0 && phase !== "deal" && (
                <div className="text-gray-600 italic text-sm self-center">
                  No cards
                </div>
              )}
            </div>
          </div>

          {/* Controls bar */}
          <div className="relative flex justify-center gap-3 h-14 items-center mt-1">
            {phase === "deal" && (
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {

                  deal();
                }}
                className="px-10 py-3 bg-green-600 hover:bg-green-500 rounded-full font-bold shadow-lg text-base tracking-wide"
              >
                Deal Cards
              </motion.button>
            )}

            {phase === "discard" && (
              <motion.button
                whileHover={selectedDiscards.length === 2 ? { scale: 1.04 } : {}}
                whileTap={selectedDiscards.length === 2 ? { scale: 0.96 } : {}}
                onClick={handleDiscardConfirm}
                disabled={selectedDiscards.length !== 2}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed rounded-full font-bold shadow-lg transition-colors text-base"
              >
                Discard to Crib
                {selectedDiscards.length > 0 && selectedDiscards.length < 2 && (
                  <span className="ml-2 text-blue-300 text-sm font-normal">
                    ({selectedDiscards.length}/2)
                  </span>
                )}
              </motion.button>
            )}

            {phase === "cut" && (
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {

                  cutDeck();
                }}
                className="px-10 py-3 bg-purple-600 hover:bg-purple-500 rounded-full font-bold shadow-lg text-base"
              >
                Cut Deck
              </motion.button>
            )}

            {phase === "pegging" && peggingTurn === "player" && !playerGo && (
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleGo}
                className="px-8 py-3 bg-red-700 hover:bg-red-600 rounded-full font-bold shadow-lg text-base"
              >
                Say "Go"
              </motion.button>
            )}

            {showHintButton && (
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={getHint}
                className="px-6 py-3 bg-amber-700 hover:bg-amber-600 rounded-full font-bold shadow-lg text-base flex items-center gap-2"
              >
                💡 Hint
              </motion.button>
            )}

          </div>
        </div>
      </div>

      {/* Sidebar */}
      <ActionLog />

      {/* Show Phase Overlay */}
      {phase === "show" && starterCard && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <motion.div
            key={showPhase}
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-[#0e1e14] p-8 rounded-2xl border-2 border-green-600/60 shadow-2xl max-w-lg w-full mx-4"
          >
            {/* Header */}
            <div className="text-center mb-2">
              <div className="text-xs text-gray-500 uppercase tracking-widest font-bold mb-1">
                The Show
              </div>
              <h2 className="text-2xl font-black text-green-400 uppercase tracking-wide">
                {showPhase === "player" && "Your Hand"}
                {showPhase === "ai" && "AI's Hand"}
                {showPhase === "crib" &&
                  `The Crib (${dealer === "player" ? "Yours" : "AI's"})`}
              </h2>
            </div>

            {/* Starter card label */}
            <div className="flex items-center justify-center gap-2 mb-4 text-xs text-gray-400">
              <span>Starter:</span>
              <span className="text-white font-bold">
                {starterCard.rank} of {starterCard.suit}
              </span>
            </div>

            {/* Cards */}
            <div className="flex justify-center gap-3 mb-6">
              {showPhase === "player" &&
                playerHand.map((c) => <Card key={c.id} card={c} />)}
              {showPhase === "ai" &&
                aiHand.map((c) => <Card key={c.id} card={c} />)}
              {showPhase === "crib" && crib.map((c) => <Card key={c.id} card={c} />)}
            </div>

            {/* Score breakdown */}
            {(() => {
              let score = { total: 0, details: [] as { name: string; points: number }[] };
              if (showPhase === "player")
                score = scoreHand(playerHand, starterCard, false);
              else if (showPhase === "ai")
                score = scoreHand(aiHand, starterCard, false);
              else if (showPhase === "crib")
                score = scoreHand(crib, starterCard, true);

              return (
                <div className="bg-black/30 rounded-xl p-4 mb-6 border border-white/5">
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
                    <span className="text-sm font-bold text-gray-300">Score Breakdown</span>
                    <span className="text-xl font-black text-amber-400">
                      {score.total} pts
                    </span>
                  </div>
                  {score.details.length > 0 ? (
                    <ul className="space-y-1.5">
                      {score.details.map((detail, i) => (
                        <li
                          key={i}
                          className="flex justify-between items-center text-sm"
                        >
                          <span className="text-gray-300">{detail.name}</span>
                          <span className="text-green-400 font-bold tabular-nums">
                            +{detail.points}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-500 italic text-sm text-center">
                      No points scored.
                    </p>
                  )}
                </div>
              );
            })()}

            {/* Next button */}
            <div className="flex justify-center">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={advanceShowPhase}
                className="flex items-center gap-2 px-8 py-3 bg-green-600 hover:bg-green-500 rounded-full font-bold text-base shadow-lg"
              >
                {showPhase === "crib" ? "Finish Round" : "Next"}
                <ChevronRight size={18} />
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Game Over Overlay */}
      {phase === "game_over" && (
        <div className="absolute inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#0e1e14] p-12 rounded-3xl border-2 border-amber-500/70 shadow-2xl text-center max-w-sm w-full mx-4"
          >
            <div className="text-6xl mb-4">
              {playerScore >= 121 ? "🏆" : "💀"}
            </div>
            <h2 className="text-4xl font-black text-amber-400 mb-2 uppercase tracking-widest">
              {playerScore >= 121 ? "You Win!" : "AI Wins!"}
            </h2>
            <p className="text-gray-400 mb-2">Final Score</p>
            <div className="flex justify-center gap-6 mb-8 text-2xl font-bold">
              <span className="text-green-400">You: {playerScore}</span>
              <span className="text-gray-600">vs</span>
              <span className="text-red-400">AI: {aiScore}</span>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                startNewGame();
              }}
              className="px-10 py-4 bg-amber-600 hover:bg-amber-500 text-white rounded-full font-bold text-lg shadow-lg"
            >
              Play Again
            </motion.button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
