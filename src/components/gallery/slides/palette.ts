/** The only colors a slide is allowed to use. Add a swatch here, not a hex code in a slide file. */
export const SWATCHES = {
  paper: '#f5f3ef',
  ink: '#000000',
  accent: '#1e1e1e',
  /** Governança e confiabilidade. */
  navy: '#0b2545',
  /** Integração contratual (azul institucional). */
  sabesp: '#0057a0',
  /** Tecnologia e fluxo. */
  cyan: '#0891b2',
  /** Conformidade. */
  green: '#2f9e44',
  /** Atenção. */
  amber: '#d97706',
  /** Não conformidade. */
  red: '#dc2626',
  /** Muted line/divider on paper backgrounds. */
  mist: '#d8d3c8',
} as const

export type SwatchName = keyof typeof SWATCHES
