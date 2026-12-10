// Logo "LN" desenhada a mao, inspirada no logo do canal Literalmente Nos.
export default function Logo({ size = 72, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      className={className}
      aria-label="Literalmente Nos"
    >
      {/* L */}
      <path
        d="M58 44 C 54 90, 56 120, 60 148 L 118 150"
        stroke="white"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* N (meio bagunçado, estilo desenho) */}
      <path
        d="M96 150 C 92 110, 94 70, 98 50 L 118 118 L 128 48 C 132 90, 130 130, 134 150"
        stroke="white"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* respingos / tracinhos soltos */}
      <path d="M140 40 l 14 -6" stroke="white" strokeWidth="5" strokeLinecap="round" />
      <path d="M150 52 l 16 -2" stroke="white" strokeWidth="5" strokeLinecap="round" />
      <path d="M52 158 l -12 -8" stroke="white" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}
