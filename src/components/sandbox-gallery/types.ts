export type SandboxGalleryProps = {
  itemCount: number
}

export type SandboxItem = {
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
export type SandboxMinimapLayout = {
  segmentHeightPx: number
  trackWidthPx: number
  trackOffsetPx: number
  thumbOverlayLeftPx: number
  thumbOverlayWidthPx: number
}
