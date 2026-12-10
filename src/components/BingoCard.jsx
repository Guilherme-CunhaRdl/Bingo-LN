import { FREE_LABEL } from '../lib/bingo'

export default function BingoCard({ cells, markedSet, winningIndices, onToggle }) {
  return (
    <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
      {cells.map((cell, i) => {
        const marked = cell.free || markedSet.has(i)
        const isWinning = winningIndices.has(i)
        return (
          <button
            key={cell.id + i}
            onClick={() => !cell.free && onToggle(i)}
            disabled={cell.free}
            className={[
              'relative flex aspect-square items-center justify-center rounded-lg border p-1 text-center transition-all duration-150',
              'text-[9px] font-semibold leading-tight sm:text-[11px] md:text-xs',
              cell.free
                ? 'cursor-default border-ln-red/60 bg-ln-red/15 text-ln-red'
                : marked
                  ? 'border-ln-red bg-ln-red text-white animate-pop shadow-ln-glow'
                  : 'border-ln-border bg-ln-panel text-ln-gray hover:border-ln-red/60 hover:text-white',
              isWinning ? 'animate-glow-pulse ring-2 ring-ln-red' : '',
            ].join(' ')}
          >
            <span className="line-clamp-4">{cell.free ? FREE_LABEL : cell.label}</span>
            {marked && !cell.free && (
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-2xl font-black text-white/20">
                ✕
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
