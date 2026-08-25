import type { ReactNode } from 'react'

import { Logo } from './logo'
import { SWATCHES } from './palette'
import type { SwatchName } from './palette'

type SlideAlign = 'left' | 'center' | 'right'

const ALIGN_CLASSES: Record<SlideAlign, string> = {
  left: 'items-start text-left',
  center: 'items-center text-center',
  right: 'items-end text-right',
}

const DENSITY_CLASSES = {
  normal: 'gap-6 p-20',
  compact: 'gap-4 p-10 sm:p-12',
} as const

type SlideLayoutProps = {
  children: ReactNode
  /** Background swatch. Slides pick from the fixed palette, never a raw color. */
  bg: SwatchName
  /** Foreground (text) swatch. */
  fg: SwatchName
  align?: SlideAlign
  /** 'compact' trims padding/gap for content-heavy slides (lists, tables). */
  density?: keyof typeof DENSITY_CLASSES
  /** Large background logo mark. On by default; the cover turns it off since it shows the logo directly instead. */
  watermark?: boolean
}

/** Full-bleed static canvas. No hover/transition classes belong here — slides are rendered, not interacted with. */
export function SlideLayout({
  children,
  bg,
  fg,
  align = 'center',
  density = 'normal',
  watermark = true,
}: SlideLayoutProps) {
  return (
    <div
      className={`relative flex h-full w-full flex-col justify-center overflow-hidden ${DENSITY_CLASSES[density]} ${ALIGN_CLASSES[align]}`}
      style={{ backgroundColor: SWATCHES[bg], color: SWATCHES[fg] }}
    >
      {watermark ? (
        <Logo
          tone="mono"
          className="pointer-events-none absolute -right-[14%] -bottom-[20%] h-[145%] w-auto opacity-[0.07] select-none"
        />
      ) : null}
      {children}
    </div>
  )
}

type SlideEyebrowProps = {
  children: ReactNode
}

export function SlideEyebrow({ children }: SlideEyebrowProps) {
  return (
    <p className="text-xs font-semibold tracking-[0.12em] uppercase opacity-60">
      {children}
    </p>
  )
}

type SlideTitleProps = {
  children: ReactNode
}

export function SlideTitle({ children }: SlideTitleProps) {
  return (
    <h1 className="text-balance text-6xl font-semibold tracking-tight sm:text-8xl">
      {children}
    </h1>
  )
}

type SlideHeadingProps = {
  children: ReactNode
}

/** Section-header size for content-dense slides; SlideTitle stays reserved for title/closing slides. */
export function SlideHeading({ children }: SlideHeadingProps) {
  return (
    <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-5xl">
      {children}
    </h2>
  )
}

type SlideBodyProps = {
  children: ReactNode
}

export function SlideBody({ children }: SlideBodyProps) {
  return (
    <p className="max-w-2xl text-balance text-lg opacity-70 sm:text-xl">
      {children}
    </p>
  )
}

type SlideImageProps = {
  src: string
  alt: string
  /** 'contain' keeps the whole image visible; 'cover' fills the box and crops. */
  fit?: 'contain' | 'cover'
}

export function SlideImage({ src, alt, fit = 'contain' }: SlideImageProps) {
  return (
    <img
      src={src}
      alt={alt}
      className={`max-h-[60%] max-w-full ${fit === 'cover' ? 'object-cover' : 'object-contain'}`}
    />
  )
}
