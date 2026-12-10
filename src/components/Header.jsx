import { LN_LOGO } from '../data/assets'

export default function Header({ right = null }) {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-ln-border bg-ln-black/80 px-3 py-3 backdrop-blur sm:px-6">
      <div className="flex items-center gap-2 sm:gap-3">
        <img
          src={LN_LOGO}
          alt="Literalmente Nos"
          className="h-10 w-10 rounded-lg border border-ln-border object-cover sm:h-11 sm:w-11"
        />
        <div className="leading-tight">
          <p className="font-display text-base tracking-tight text-white sm:text-xl">
            BINGO <span className="text-ln-red">LN</span>
          </p>
          <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-ln-gray sm:text-xs">
            The Game Awards
          </p>
        </div>
      </div>
      {right}
    </header>
  )
}
