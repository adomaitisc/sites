type LogoProps = {
  className?: string
  /** 'brand' keeps the mark's own white/gray — only reads correctly on a dark bg. 'mono' uses
   * currentColor throughout, so it always contrasts with whatever bg/fg swatch the slide picked. */
  tone?: 'brand' | 'mono'
}

/** Qualidade Inteligente mark. Source: qualidadeinteligente.com/public/logo.t.svg */
export function Logo({ className = '', tone = 'brand' }: LogoProps) {
  const primary = tone === 'mono' ? 'currentColor' : 'white'
  const accent = tone === 'mono' ? 'currentColor' : '#9D9D9D'

  return (
    <svg
      viewBox="0 0 83 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M82.656 35.9999L61.992 5.78134e-07L20.664 0L0 36L20.664 72H61.992L66.4693 64.1999L25.1412 64.2L8.95441 36L25.1412 7.8L57.5148 7.8L73.7016 35.9999H82.656Z"
        fill={primary}
      />
      <path
        d="M79.077 42.2353H70.1226L61.3737 57.4773H70.3281L79.077 42.2353Z"
        fill={primary}
      />
      <path
        d="M73.7016 35.9999H82.656L79.87 40.8497H70.9113L73.7016 35.9999Z"
        fill={accent}
      />
      <path
        d="M52.9815 15.6976L64.6351 35.9999L52.9815 56.3022H29.6745L18.021 35.9999L29.6745 15.6976H52.9815Z"
        fill={primary}
      />
    </svg>
  )
}
