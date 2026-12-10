import Logo from './Logo'

export default function Header({ right = null }) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-ln-border bg-ln-black/80 px-4 py-3 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <Logo size={44} />
        <div className="leading-tight">
          <p className="font-display text-lg tracking-tight text-white sm:text-xl">
            BINGO <span className="text-ln-red">LN</span>
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ln-gray sm:text-xs">
            The Game Awards
          </p>
        </div>
      </div>
      {right}
    </header>
  )
}
