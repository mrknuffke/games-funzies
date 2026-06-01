import { AnimatePresence, motion } from 'framer-motion';
import { Board } from './Board.tsx';
import { ScorePanel } from './ScorePanel.tsx';
import { WinScreen } from './WinScreen.tsx';
import { Dice } from './Dice.tsx';
import { useGameStore, selectWhitePips, selectBlackPips } from '@/src/store/gameStore.ts';
import { getLegalMoves } from '@/src/lib/moves.ts';

export function Game() {
  const {
    board,
    dice,
    currentPlayer,
    phase,
    selectedPoint,
    legalMovesFromSelected,
    gameMode,
    matchScore,
    winner,
    winType,
    difficulty,
    rollDiceAction,
    selectPoint,
    makeMove,
    endTurn,
    startGame,
    resetGame,
  } = useGameStore();

  const whitePips = useGameStore(selectWhitePips);
  const blackPips = useGameStore(selectBlackPips);
  const pipCounts = { white: whitePips, black: blackPips };

  const allLegalMoves = phase === 'moving' && dice.rolled
    ? getLegalMoves(board, currentPlayer, dice.remaining)
    : [];

  const hasMovesRemaining = allLegalMoves.length > 0;

  const isAITurn = gameMode === 'vs-ai' && currentPlayer === 'black';
  const isDoubles = dice.rolled && dice.values[0] === dice.values[1];

  // Dice + roll button rendered in the board's center strip
  const centerContent = (
    <div className="flex items-center gap-4">
      {phase === 'rolling' && !isAITurn && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={rollDiceAction}
          className="px-8 py-2.5 rounded font-['Cinzel'] text-sm tracking-[0.15em] uppercase font-semibold text-amber-950 bg-gradient-to-b from-amber-400 to-amber-600 shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:shadow-[0_0_35px_rgba(245,158,11,0.6)] transition-shadow"
        >
          Roll Dice
        </motion.button>
      )}

      {dice.rolled && (
        <Dice dice={dice} isDoubles={isDoubles} />
      )}

      {phase === 'moving' && !hasMovesRemaining && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={endTurn}
          className="px-5 py-2 rounded border border-amber-500/40 text-amber-400 text-sm font-['Inter'] tracking-wide hover:bg-amber-500/10 transition-colors"
        >
          End Turn
        </motion.button>
      )}

      {isAITurn && phase !== 'game-over' && (
        <span className="text-amber-500/60 text-xs font-['Inter'] uppercase tracking-widest animate-pulse">
          AI thinking...
        </span>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center p-6 gap-3 relative">
      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_#1a1020_0%,_#0a0a0f_70%)] pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex items-center gap-4">
        <h1 className="font-['Cinzel'] text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-amber-300 to-amber-600 tracking-[0.2em] uppercase">
          Backgammon
        </h1>
        <button
          onClick={resetGame}
          className="text-white/20 hover:text-white/40 transition-colors text-xs font-['Inter'] uppercase tracking-wider"
        >
          Menu
        </button>
      </div>

      {/* Score panel */}
      <div
        className="relative z-10 w-full max-w-5xl rounded-xl"
        style={{
          background: 'linear-gradient(to bottom, rgba(255,255,255,0.03), transparent)',
          border: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        <ScorePanel
          currentPlayer={currentPlayer}
          phase={phase}
          dice={dice}
          pipCounts={pipCounts}
          matchScore={matchScore}
          onRoll={rollDiceAction}
          onEndTurn={endTurn}
          gameMode={gameMode}
          hasMovesRemaining={hasMovesRemaining}
        />
      </div>

      {/* Board */}
      <div className="relative z-10 w-full max-w-5xl">
        <Board
          board={board}
          currentPlayer={currentPlayer}
          selectedPoint={selectedPoint}
          legalMovesFromSelected={legalMovesFromSelected}
          allLegalMoves={allLegalMoves}
          phase={phase}
          onSelectPoint={selectPoint}
          onMakeMove={makeMove}
          centerContent={centerContent}
        />
      </div>

      {/* Win screen */}
      <AnimatePresence>
        {phase === 'game-over' && winner && winType && (
          <WinScreen
            winner={winner}
            winType={winType}
            matchScore={matchScore}
            onPlayAgain={() => startGame(gameMode, difficulty)}
            onMenu={resetGame}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
