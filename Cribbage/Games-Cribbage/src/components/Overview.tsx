import { motion } from "framer-motion";
import { Hand, Play, Calculator, Lightbulb, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

interface OverviewProps {
  onStart: () => void;
}

export function Overview({ onStart }: OverviewProps) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="min-h-screen bg-green-900 text-white flex items-center justify-center p-4 font-sans">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-4xl w-full bg-gray-900 p-8 md:p-10 rounded-3xl border-2 border-amber-500/50 shadow-2xl overflow-y-auto max-h-[90vh]"
      >
        <h1 className="text-4xl md:text-5xl font-black text-amber-400 mb-4 text-center uppercase tracking-widest drop-shadow-lg">
          How to Play Cribbage
        </h1>
        
        <p className="text-center text-gray-300 text-lg md:text-xl mb-10 max-w-2xl mx-auto">
          Don't worry about memorizing all the rules! The game does the math for you. 
          Here is the basic flow of a round:
        </p>

        <div className="grid md:grid-cols-3 gap-6 mb-10">
          <div className="bg-green-800/40 border border-green-500/30 p-6 rounded-2xl flex flex-col items-center text-center">
            <div className="bg-amber-500/20 p-4 rounded-full mb-4">
              <Hand className="w-8 h-8 text-amber-400" />
            </div>
            <h3 className="text-xl font-bold text-green-300 mb-2">1. The Discard</h3>
            <p className="text-gray-300 text-sm">
              You are dealt 6 cards. Choose <strong>2 cards to throw away</strong> into the "Crib" (a bonus hand for the dealer). Keep the 4 cards that make the best combinations.
            </p>
          </div>

          <div className="bg-green-800/40 border border-green-500/30 p-6 rounded-2xl flex flex-col items-center text-center">
            <div className="bg-amber-500/20 p-4 rounded-full mb-4">
              <Play className="w-8 h-8 text-amber-400" />
            </div>
            <h3 className="text-xl font-bold text-green-300 mb-2">2. The Play</h3>
            <p className="text-gray-300 text-sm">
              Take turns playing one card at a time. The running total <strong>cannot go over 31</strong>. You score points if you make the total exactly 15 or 31, or if you play pairs and runs.
            </p>
          </div>

          <div className="bg-green-800/40 border border-green-500/30 p-6 rounded-2xl flex flex-col items-center text-center">
            <div className="bg-amber-500/20 p-4 rounded-full mb-4">
              <Calculator className="w-8 h-8 text-amber-400" />
            </div>
            <h3 className="text-xl font-bold text-green-300 mb-2">3. The Count</h3>
            <p className="text-gray-300 text-sm">
              After all cards are played, the game automatically counts your hand. You get points for cards that <strong>add up to 15</strong>, <strong>pairs</strong>, and <strong>runs</strong> (like 3-4-5).
            </p>
          </div>
        </div>

        <div className="bg-blue-900/40 border border-blue-500/30 p-6 rounded-2xl flex items-start gap-4 mb-10">
          <Lightbulb className="w-10 h-10 text-blue-400 flex-shrink-0 mt-1" />
          <div>
            <h3 className="text-xl font-bold text-blue-300 mb-2">The Ultimate Beginner Tip</h3>
            <p className="text-gray-300">
              The best way to learn is to just start playing! Whenever it's your turn, click the <strong>"Hint"</strong> button. The AI will tell you exactly what card to play and explain <em>why</em> it's a good move.
            </p>
          </div>
        </div>

        {/* Detailed Rules Toggle */}
        <div className="mb-10">
          <button 
            onClick={() => setShowDetails(!showDetails)}
            className="w-full flex items-center justify-between bg-gray-800 hover:bg-gray-700 p-4 rounded-xl border border-gray-600 transition-colors"
          >
            <span className="text-xl font-bold text-amber-300">Detailed Rules & Scoring</span>
            {showDetails ? <ChevronUp /> : <ChevronDown />}
          </button>
          
          {showDetails && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mt-4 space-y-6 text-gray-300 bg-gray-800/50 p-6 rounded-xl border border-gray-700 text-base md:text-lg"
            >
              <section>
                <h3 className="text-2xl font-bold text-green-400 mb-2">Game Objective</h3>
                <p>The goal is to be the first player to score <strong>121 points</strong>.</p>
              </section>

              <section>
                <h3 className="text-2xl font-bold text-green-400 mb-2">Phases of the Game</h3>
                <ol className="list-decimal list-inside space-y-4">
                  <li>
                    <strong className="text-amber-300">The Deal & Discard:</strong> Each player is dealt 6 cards. Both players choose 2 cards to discard face-down to form the <strong>Crib</strong>. The Crib is an extra 4-card hand that belongs to the dealer and is scored at the end of the round.
                  </li>
                  <li>
                    <strong className="text-amber-300">The Cut:</strong> The non-dealer cuts the remaining deck to reveal the "Starter" card. If the Starter card is a Jack, the dealer immediately scores 2 points (called "His Heels").
                  </li>
                  <li>
                    <strong className="text-amber-300">The Play (Pegging):</strong> Players take turns playing one card face-up, keeping a running total of the card values (Face cards = 10, Aces = 1). The total cannot exceed 31.
                    <ul className="list-disc list-inside ml-6 mt-2 text-gray-400 space-y-1 text-base">
                      <li>If you cannot play a card without exceeding 31, you must say <strong>"Go"</strong>.</li>
                      <li>Your opponent then plays as many cards as they can without exceeding 31.</li>
                      <li>The last person to play a card scores 1 point for a "Go", or 2 points if they hit exactly 31.</li>
                      <li>The count then resets to 0, and play continues until all cards are played.</li>
                    </ul>
                  </li>
                  <li>
                    <strong className="text-amber-300">The Show (Counting):</strong> After all cards are played, players score their hands. Your score is based on your 4 cards plus the Starter card. The non-dealer counts first, then the dealer, and finally the dealer counts the Crib.
                  </li>
                </ol>
              </section>

              <section>
                <h3 className="text-2xl font-bold text-green-400 mb-2">Scoring Combinations</h3>
                <p className="mb-2 text-sm text-gray-400">These apply during both Pegging and The Show (except Flushes and Nobs, which are only in The Show).</p>
                <ul className="space-y-3">
                  <li><strong className="text-amber-300">15s:</strong> Any combination of cards adding up to exactly 15 scores <strong>2 points</strong>.</li>
                  <li><strong className="text-amber-300">Pairs:</strong> Two cards of the same rank score <strong>2 points</strong>. Three of a kind is 6 points (3 different pairs). Four of a kind is 12 points (6 different pairs).</li>
                  <li><strong className="text-amber-300">Runs:</strong> A sequence of 3 or more consecutive cards (e.g., 4-5-6) scores <strong>1 point per card</strong>. Suits do not matter.</li>
                  <li><strong className="text-amber-300">Flushes (The Show only):</strong> 4 cards of the same suit in your hand scores <strong>4 points</strong>. If the Starter card is also the same suit, it scores <strong>5 points</strong>. (Note: In the Crib, a flush only counts if all 5 cards are the same suit).</li>
                  <li><strong className="text-amber-300">His Nobs (The Show only):</strong> Holding the Jack of the same suit as the Starter card scores <strong>1 point</strong>.</li>
                </ul>
              </section>
            </motion.div>
          )}
        </div>

        <div className="flex justify-center">
          <button
            onClick={onStart}
            className="px-12 py-4 bg-amber-600 hover:bg-amber-500 text-white rounded-full font-bold text-2xl shadow-[0_0_20px_rgba(217,119,6,0.4)] transition-transform active:scale-95 uppercase tracking-wider"
          >
            Start Learning
          </button>
        </div>
      </motion.div>
    </div>
  );
}
