import { CREW, GAME_DECOR } from '../data/assets'

// Decoracao de fundo da tela de login: os bonecos da galera espalhados
// nos cantos/laterais, estilo a Thumb do canal (capa do The Game Awards).
//
// Os bonecos tem FUNDO BRANCO. Usamos mix-blend-mode "screen" sobre o fundo
// preto: o branco "some" (vira transparente) e so o personagem aparece,
// imitando um recorte. Ficam atras do conteudo (pointer-events-none).
//
// Em telas pequenas mostramos menos bonecos (os marcados com mobile).

// Bonecos = protagonistas: grandes, nitidos e COLADOS nos cantos da tela.
// Empilhados em coluna na esquerda e na direita, encostados nas bordas.
const LAYOUT = {
  // canto inferior esquerdo (um na frente do outro, colados na borda)
  Breno: 'left-0 bottom-0 w-52 sm:w-80 lg:w-[26rem]',
  Edivan: 'left-0 bottom-52 w-40 sm:w-60 lg:w-80 hidden sm:block',
  Guilherme: 'left-40 bottom-0 w-52 sm:w-80 lg:w-[26rem] hidden lg:block',
  // canto inferior direito
  Klayver: 'right-0 bottom-0 w-52 sm:w-80 lg:w-[26rem]',
  Thuany: 'right-0 bottom-52 w-40 sm:w-60 lg:w-80 hidden sm:block',
  Rian: 'right-40 bottom-0 w-52 sm:w-80 lg:w-[26rem] hidden lg:block',
}

// icones de jogos: bem sutis, atras de tudo (coadjuvantes)
const GAME_LAYOUT = {
  Peak: 'top-6 left-6 w-24 sm:w-32 rotate-[-8deg]',
  Pico: 'top-10 right-8 w-24 sm:w-32 rotate-[8deg]',
  Cuphead: 'top-1/4 left-1/3 w-20 sm:w-28 rotate-[5deg] hidden sm:block',
  LegoBatman: 'top-1/3 right-1/3 w-24 sm:w-28 rotate-[-6deg] hidden md:block',
  Nerd: 'top-1/2 left-1/2 w-20 sm:w-24 -translate-x-1/2 rotate-[10deg] hidden md:block',
}

export default function CrewDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* camada 1: icones de jogos, bem sutis, bem ao fundo */}
      {GAME_DECOR.filter((g) => GAME_LAYOUT[g.name]).map((g) => (
        <img
          key={g.name}
          src={g.img}
          alt=""
          aria-hidden="true"
          className={[
            'absolute select-none object-contain opacity-[0.12] mix-blend-screen',
            GAME_LAYOUT[g.name],
          ].join(' ')}
        />
      ))}

      {/* camada 2: bonecos da galera = PROTAGONISTAS, grandes, nitidos e nos cantos */}
      {CREW.map((p) => (
        <img
          key={p.name}
          src={p.img}
          alt=""
          aria-hidden="true"
          className={[
            'absolute select-none object-contain opacity-100 mix-blend-screen drop-shadow-[0_0_40px_rgba(255,30,30,0.15)]',
            LAYOUT[p.name] ?? 'left-0 bottom-0 w-52',
          ].join(' ')}
        />
      ))}

      {/* escurecimento no centro pra destacar o formulario sem apagar os bonecos */}
      <div className="absolute inset-0 bg-radial-fade" />
    </div>
  )
}
