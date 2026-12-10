import { CREW } from '../data/assets'

// Decoracao de fundo da tela de login: os bonecos da galera espalhados
// nos cantos/laterais, estilo a Thumb do canal (capa do The Game Awards).
//
// Os bonecos tem FUNDO BRANCO. Usamos mix-blend-mode "screen" sobre o fundo
// preto: o branco "some" (vira transparente) e so o personagem aparece,
// imitando um recorte. Ficam atras do conteudo (pointer-events-none).
//
// Em telas pequenas mostramos menos bonecos (os marcados com mobile).

// posicao de cada boneco (como "poster" de canto, bem maiores no PC)
const LAYOUT = {
  Breno: 'left-0 bottom-0 w-40 sm:w-64 lg:w-80',
  Edivan: 'left-16 bottom-40 w-32 sm:w-52 lg:w-64 hidden sm:block',
  Guilherme: 'left-40 bottom-0 w-40 sm:w-64 lg:w-80 hidden md:block',
  Klayver: 'right-0 bottom-32 w-40 sm:w-64 lg:w-80',
  Rian: 'right-4 bottom-0 w-32 sm:w-56 lg:w-72 hidden sm:block',
  Thuany: 'right-40 bottom-0 w-32 sm:w-52 lg:w-64 hidden md:block',
}

export default function CrewDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {CREW.map((p) => (
        <img
          key={p.name}
          src={p.img}
          alt=""
          aria-hidden="true"
          className={[
            'absolute select-none object-contain opacity-90 mix-blend-screen drop-shadow-[0_0_30px_rgba(0,0,0,0.9)]',
            LAYOUT[p.name] ?? 'left-0 bottom-0 w-40',
          ].join(' ')}
        />
      ))}
      {/* escurecimento no centro pra destacar o formulario sem apagar os bonecos */}
      <div className="absolute inset-0 bg-radial-fade" />
    </div>
  )
}
