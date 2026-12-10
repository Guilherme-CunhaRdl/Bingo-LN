// Caminhos das imagens (ficam na pasta /public, servidas a partir da raiz "/").
// Os nomes de arquivo tem espacos e parenteses, entao referenciamos aqui uma vez
// so e usamos as constantes no resto do app.

export const LN_LOGO = '/LN_icon.jpg'
export const TGA_LOGO = '/AO VIVO (2).png'
export const MONKEY_MASCOT = '/AO VIVO (1).png'

// Bonecos da galera (imagens estilo GTA, fundo branco, nome embutido no topo).
export const CREW = [
  { name: 'Rian', img: '/Rian (2).png' },
  { name: 'Klayver', img: '/Klayver (2).png' },
  { name: 'Edivan', img: '/Edivan.png' },
  { name: 'Guilherme', img: '/Guilherme (2).png' },
  { name: 'Breno', img: '/Breno (2).png' },
  { name: 'Thuany', img: '/Thuany.png' },
]

// Mascotes / jogos usados como decoracao de fundo na tela de jogo.
export const GAME_DECOR = [
  { name: 'Peak', img: '/Peak.png' },
  { name: 'Pico', img: '/Pico.png' },
  { name: 'Cuphead', img: '/CupheadCharacterPose.png' },
  { name: 'LegoBatman', img: '/LegoBAtamn.webp' },
  { name: 'Nerd', img: '/Nerd.png' },
  { name: 'Macaco', img: MONKEY_MASCOT },
]
