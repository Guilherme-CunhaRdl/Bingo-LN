import { useMemo, useState } from 'react'
import { buildWrapped } from '../lib/wrapped'

// LN Wrapped: retrospectiva individual estilo Spotify Wrapped, em slides.
export default function WrappedScreen({ me, players, predictions, votes, onClose }) {
  const w = useMemo(
    () => buildWrapped({ me, players, predictions, votes }),
    [me, players, predictions, votes],
  )

  // slides: 0 = intro/titulo, 1 = numeros, 2 = veredito
  const [slide, setSlide] = useState(0)
  const slides = 3

  function next() {
    setSlide((s) => Math.min(slides - 1, s + 1))
  }
  function prev() {
    setSlide((s) => Math.max(0, s - 1))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur">
      <div className="relative w-full max-w-md">
        {/* barra de progresso dos slides */}
        <div className="mb-3 flex gap-1">
          {Array.from({ length: slides }).map((_, i) => (
            <span
              key={i}
              className={[
                'h-1 flex-1 rounded-full transition-all',
                i <= slide ? 'bg-ln-red' : 'bg-ln-border',
              ].join(' ')}
            />
          ))}
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-ln-border bg-gradient-to-b from-ln-panel to-ln-black p-6 shadow-ln-glow">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-display text-xs uppercase tracking-[0.25em] text-ln-red">
              LN Wrapped {new Date().getFullYear()}
            </span>
            <span className="text-[11px] text-ln-gray">
              {slide + 1} / {slides}
            </span>
          </div>

          {slide === 0 && (
            <div className="animate-pop py-6 text-center">
              <p className="text-sm text-ln-gray">
                {w.name}, voce foi...
              </p>
              <p className="mt-3 font-display text-4xl leading-tight text-white">
                {w.title}
              </p>
              <p className="mt-3 text-sm italic text-ln-gray">{w.subtitle}</p>
            </div>
          )}

          {slide === 1 && (
            <div className="animate-pop grid grid-cols-2 gap-3 py-2">
              <Stat big={w.totalMarcado} label="Acontecimentos marcados" />
              <Stat
                big={`${w.rankPos}º`}
                label={`de ${w.totalPlayers} no ranking`}
              />
              <Stat big={w.acertos} label="Previsoes certas" />
              <Stat big={`${w.pctErrado}%`} label="Palpites errados" />
            </div>
          )}

          {slide === 2 && (
            <div className="animate-pop py-4 text-center">
              <div className="rounded-2xl bg-ln-red/15 p-5">
                <p className="font-display text-xl text-white">
                  {w.fezBingo ? 'Voce fez BINGO! 🎉' : 'Zero bingos. 💀'}
                </p>
                <p className="mt-2 text-sm text-ln-gray">
                  {w.premiosGanhos > 0
                    ? `Levou ${w.premiosGanhos} premio(s) nos LN Awards.`
                    : 'Nenhum premio nos LN Awards... quem sabe ano que vem.'}
                </p>
              </div>
              <p className="mt-4 text-xs text-ln-gray">
                Bingo TGA: {w.marcadosTga} • Amigos: {w.marcadosAmigos}
              </p>
            </div>
          )}

          {/* navegacao */}
          <div className="mt-6 flex items-center justify-between gap-2">
            <button
              onClick={prev}
              disabled={slide === 0}
              className="rounded-lg border border-ln-border px-3 py-2 text-xs text-ln-gray transition hover:text-white disabled:opacity-30"
            >
              ‹ Voltar
            </button>
            {slide < slides - 1 ? (
              <button
                onClick={next}
                className="flex-1 rounded-lg bg-ln-red py-2 font-display text-sm tracking-wide text-white transition hover:bg-ln-red-dark"
              >
                PROXIMO ›
              </button>
            ) : (
              <button
                onClick={onClose}
                className="flex-1 rounded-lg bg-ln-red py-2 font-display text-sm tracking-wide text-white transition hover:bg-ln-red-dark"
              >
                FECHAR
              </button>
            )}
          </div>
        </div>

        <button
          onClick={onClose}
          className="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full border border-ln-border bg-ln-black text-ln-gray transition hover:text-white"
          aria-label="Fechar"
        >
          ✕
        </button>
      </div>
    </div>
  )
}

function Stat({ big, label }) {
  return (
    <div className="rounded-2xl border border-ln-border bg-ln-black p-4 text-center">
      <p className="font-display text-3xl text-ln-red">{big}</p>
      <p className="mt-1 text-[11px] leading-tight text-ln-gray">{label}</p>
    </div>
  )
}
