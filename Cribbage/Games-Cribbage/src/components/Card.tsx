import React from "react";
import { motion } from "framer-motion";
import { Card as CardType } from "../lib/deck";
import { cn } from "../lib/utils";

interface CardProps {
  key?: React.Key;
  card: CardType;
  faceDown?: boolean;
  onClick?: () => void;
  selected?: boolean;
  /** Grayed out but not fully disabled — e.g. can't play because it would exceed 31 */
  dimmed?: boolean;
  className?: string;
  disabled?: boolean;
}

export function Card({
  card,
  faceDown,
  onClick,
  selected,
  dimmed,
  className,
  disabled,
}: CardProps) {
  const isRed = card.suit === "hearts" || card.suit === "diamonds";
  const suitSymbol = {
    hearts: "♥",
    diamonds: "♦",
    clubs: "♣",
    spades: "♠",
  }[card.suit];

  const isClickable = !disabled && !!onClick;

  return (
    <motion.div
      layout
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{
        scale: 1,
        opacity: dimmed ? 0.4 : 1,
        y: selected ? -22 : 0,
      }}
      whileHover={isClickable && !faceDown ? { y: selected ? -22 : -12, scale: 1.04 } : {}}
      whileTap={isClickable ? { scale: 0.97 } : {}}
      onClick={!disabled ? onClick : undefined}
      className={cn(
        "relative w-24 h-36 rounded-xl shadow-lg flex flex-col justify-between p-2 select-none transition-colors",
        faceDown
          ? "bg-[#1a3a8a] border-2 border-[#0d2060] cursor-default"
          : "bg-white border-2",
        !faceDown && !disabled && isClickable && "cursor-pointer",
        !faceDown && !disabled && !isClickable && "cursor-default",
        disabled && !faceDown && "cursor-not-allowed",
        selected && !faceDown && "border-blue-400 ring-2 ring-blue-400/60 shadow-[0_0_12px_rgba(96,165,250,0.4)]",
        !selected && !faceDown && "border-gray-200",
        className,
      )}
    >
      {!faceDown && (
        <>
          {/* Top-left rank + suit */}
          <div
            className={cn(
              "text-base font-black leading-none",
              isRed ? "text-red-600" : "text-gray-900",
            )}
          >
            {card.rank}
            <div className="text-sm leading-none">{suitSymbol}</div>
          </div>

          {/* Center suit watermark */}
          <div
            className={cn(
              "absolute inset-0 flex items-center justify-center text-5xl pointer-events-none",
              isRed ? "text-red-100" : "text-gray-100",
            )}
          >
            {suitSymbol}
          </div>

          {/* Bottom-right rank + suit (rotated) */}
          <div
            className={cn(
              "text-base font-black leading-none rotate-180 self-end",
              isRed ? "text-red-600" : "text-gray-900",
            )}
          >
            {card.rank}
            <div className="text-sm leading-none">{suitSymbol}</div>
          </div>
        </>
      )}

      {faceDown && (
        <div className="absolute inset-2 rounded-lg border border-[#2540a0]/50 flex items-center justify-center overflow-hidden">
          {/* Diamond pattern back */}
          <div className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: "repeating-linear-gradient(45deg, #3050c0 0, #3050c0 1px, transparent 0, transparent 50%)",
              backgroundSize: "8px 8px",
            }}
          />
          <div className="w-10 h-10 rounded-full bg-[#2540a0]/40 border border-[#3050c0]/50" />
        </div>
      )}
    </motion.div>
  );
}
