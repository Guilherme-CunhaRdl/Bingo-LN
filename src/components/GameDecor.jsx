import { GAME_DECOR } from '../data/assets'

// Decoracao de fundo da tela de jogo: mascotes/jogos espalhados, bem sutis,
// atras de tudo (pointer-events-none, z baixo), pra nao atrapalhar a cartela.
// Fundo branco das imagens some com mix-blend-screen sobre o preto.

const LAYOUT = {
  Peak: 'top-24 left-2 w-28 sm:w-40 rotate-[-8deg]',
  Pico: 'top-1/3 right-2 w-28 sm:w-40 rotate-[6deg] hidden sm:block',
  Cuphead: 'bottom-10 left-4 w-28 sm:w-44 rotate-[4deg]',
  LegoBatman: 'bottom-24 right-4 w-32 sm:w-48 rotate-[-5deg] hidden sm:block',
  Nerd: 'top-1/2 left-1/3 w-24 sm:w-32 rotate-[10deg] hidden md:block',
  Macaco: 'bottom-2 left-1/2 w-32 sm:w-44 -translate-x-1/2 hidden lg:block',
}

export default function GameDecor() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {GAME_DECOR.map((g) => (
        <img
          key={g.name}
          src={g.img}
          alt=""
          aria-hidden="true"
          className={[
            'absolute select-none object-contain opacity-[0.12] mix-blend-screen',
            LAYOUT[g.name] ?? 'top-10 left-10 w-28',
          ].join(' ')}
        />
      ))}
    </div>
  )
}
