import type { ComponentType } from 'react'

/** {@link import('./view').View} renders the fixed deck from {@link import('./slides').SLIDES}. */
export type ViewProps = Record<string, never>

export type GallerySlide = {
  id: string
  index: number
  title: string
  Component: ComponentType
}

export type MeasuredMinimapSlide = {
  id: string
  title: string
  Component: ComponentType
  left: number
  width: number
}

export type MinimapState = {
  trackWidth: number
  viewportWidth: number
  slideSize: number
  slides: Array<MeasuredMinimapSlide>
}

/** Derived pixel layout for the minimap rail and viewport thumb. */
export type MinimapLayout = {
  segmentHeightPx: number
  trackWidthPx: number
  trackOffsetPx: number
  thumbOverlayLeftPx: number
  thumbOverlayWidthPx: number
}

/** Offset-independent minimap chrome; live track translate comes from the rail's native scrollLeft (imperative). */
export type MinimapStaticLayout = Omit<MinimapLayout, 'trackOffsetPx'>
