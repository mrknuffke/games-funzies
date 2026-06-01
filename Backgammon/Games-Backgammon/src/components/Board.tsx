import { type ReactNode } from 'react';
import { Point } from './Point.tsx';
import { Bar } from './Bar.tsx';
import { BearOffTray } from './BearOffTray.tsx';
import type { BoardState, Move, Player } from '@/src/lib/types.ts';

interface Props {
  board: BoardState;
  currentPlayer: Player;
  selectedPoint: number | 'bar' | null;
  legalMovesFromSelected: Move[];
  allLegalMoves: Move[];
  phase: string;
  onSelectPoint: (p: number | 'bar') => void;
  onMakeMove: (move: Move) => void;
  centerContent?: ReactNode;
}

export function Board({
  board,
  currentPlayer,
  selectedPoint,
  legalMovesFromSelected,
  allLegalMoves,
  phase,
  onSelectPoint,
  onMakeMove,
  centerContent,
}: Props) {
  const legalDestinations = new Set(legalMovesFromSelected.map(m => m.to));
  const legalSources = new Set(allLegalMoves.map(m => m.from));

  const isBarLegalSource = legalSources.has('bar');
  const isBarSelected = selectedPoint === 'bar';

  const handlePointClick = (pointNum: number) => {
    if (phase !== 'moving') return;

    if (legalDestinations.has(pointNum)) {
      const move = legalMovesFromSelected.find(m => m.to === pointNum);
      if (move) onMakeMove(move);
    } else if (legalSources.has(pointNum)) {
      onSelectPoint(pointNum);
    }
  };

  const handleBearOff = () => {
    const move = legalMovesFromSelected.find(m => m.to === 'off');
    if (move) onMakeMove(move);
  };

  const handleBarClick = () => {
    if (phase !== 'moving') return;
    if (isBarLegalSource) onSelectPoint('bar');
  };

  const topPoints = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];
  const bottomPoints = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];

  const bearOffLegal = legalDestinations.has('off');

  const renderPoint = (pn: number, isTop: boolean) => (
    <Point
      key={pn}
      pointNumber={pn}
      state={board.points[pn - 1]}
      isTop={isTop}
      isLegalDestination={legalDestinations.has(pn)}
      isSelected={selectedPoint === pn}
      currentPlayer={currentPlayer}
      onSelect={() => handlePointClick(pn)}
      onMoveHere={() => handlePointClick(pn)}
    />
  );

  return (
    <div
      className="relative rounded-xl overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #1a0e06 0%, #0f0905 50%, #1a0e06 100%)',
        border: '3px solid rgba(180,140,60,0.35)',
        boxShadow: '0 0 80px rgba(0,0,0,0.8), inset 0 0 60px rgba(0,0,0,0.5)',
      }}
    >
      {/* Felt texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-10"
        style={{
          backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(255,255,255,0.02) 2px, rgba(255,255,255,0.02) 4px)`,
        }}
      />

      {/* Inner border */}
      <div className="absolute inset-1 rounded-lg pointer-events-none"
        style={{ border: '1px solid rgba(180,140,60,0.12)' }} />

      <div className="flex p-3">
        {/* Left bear-off */}
        <BearOffTray
          player="black"
          count={board.borneOff.black}
          isLegalDestination={bearOffLegal && currentPlayer === 'black'}
          onBearOff={handleBearOff}
        />

        {/* Main board */}
        <div className="flex flex-col flex-1 min-w-0">
          {/* Top half */}
          <div className="flex h-[280px] gap-0">
            <div className="flex flex-1 min-w-0 gap-[2px] px-2 py-5">
              {topPoints.slice(0, 6).map(pn => renderPoint(pn, true))}
            </div>

            <Bar
              whiteCount={board.bar.white}
              blackCount={board.bar.black}
              currentPlayer={currentPlayer}
              isLegalSource={isBarLegalSource}
              isSelected={isBarSelected}
              onSelect={handleBarClick}
            />

            <div className="flex flex-1 min-w-0 gap-[2px] px-2 py-5">
              {topPoints.slice(6).map(pn => renderPoint(pn, true))}
            </div>
          </div>

          {/* Center strip — dice go here */}
          <div className="h-16 flex items-center justify-center relative">
            <div className="absolute inset-0 h-px top-1/2" style={{ background: 'linear-gradient(to right, transparent, rgba(180,140,60,0.25), transparent)' }} />
            <div className="relative z-10">
              {centerContent}
            </div>
          </div>

          {/* Bottom half */}
          <div className="flex h-[280px] gap-0">
            <div className="flex flex-1 min-w-0 gap-[2px] px-2 py-5">
              {bottomPoints.slice(0, 6).map(pn => renderPoint(pn, false))}
            </div>

            <div className="w-16 flex-shrink-0" />

            <div className="flex flex-1 min-w-0 gap-[2px] px-2 py-5">
              {bottomPoints.slice(6).map(pn => renderPoint(pn, false))}
            </div>
          </div>
        </div>

        {/* Right bear-off */}
        <BearOffTray
          player="white"
          count={board.borneOff.white}
          isLegalDestination={bearOffLegal && currentPlayer === 'white'}
          onBearOff={handleBearOff}
        />
      </div>
    </div>
  );
}
