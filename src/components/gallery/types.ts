export type ViewProps = {
  itemCount: number
}

export type GallerySlide = {
  id: string
  index: number
  label: string
}

export type MeasuredMinimapSlide = {
  id: string
  label: string
  left: number
  width: number
}

export type MinimapState = {
  trackWidth: number
  viewportWidth: number
  slideSize: number
  targetOffsets: Array<number>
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

/** Offset-independent minimap chrome; live track translate comes from the engine (imperative). */
export type MinimapStaticLayout = Omit<MinimapLayout, 'trackOffsetPx'>
