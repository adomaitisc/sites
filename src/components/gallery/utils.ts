import type { SlideDefinition } from './slides'
import type {
  MinimapState,
  GallerySlide,
  MinimapLayout,
  MinimapStaticLayout,
} from './types'

/**
 * Slides are authored once at this native size (also the print page's pixel size at 96dpi:
 * 13.333in x 7.5in) and scaled to fit wherever they're rendered — the full-size frame, the
 * minimap thumbnails — so every element inside a slide stays proportional to the slide itself.
 */
export const SLIDE_CANVAS_WIDTH = 1280
export const SLIDE_CANVAS_HEIGHT = 720

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

export function isTextEditableElement(element: EventTarget | null) {
  if (!element || !(element instanceof HTMLElement)) {
    return false
  }

  if (
    element instanceof HTMLTextAreaElement ||
    element instanceof HTMLSelectElement
  ) {
    return true
  }

  if (element instanceof HTMLInputElement) {
    const type = element.type.toLowerCase()

    return type !== 'button' && type !== 'submit' && type !== 'reset'
  }

  return (
    element.isContentEditable || element.closest('[contenteditable]') !== null
  )
}

export function createGallerySlides(
  slides: ReadonlyArray<SlideDefinition>,
): Array<GallerySlide> {
  return slides.map((slide, index) => ({
    id: slide.id,
    index,
    title: slide.title,
    Component: slide.Component,
  }))
}

export function computeMinimapStaticLayout(
  minimap: MinimapState,
  viewportWidthPx: number,
  tileWidthPx: number,
): MinimapStaticLayout {
  /** Matches the 16:9 slide canvas so minimap thumbnails fill their tile with no letterboxing. */
  const segmentHeightPx = (tileWidthPx * 9) / 16
  const trackWidthPx =
    minimap.trackWidth > 0 && minimap.slideSize > 0
      ? (minimap.trackWidth / minimap.slideSize) * tileWidthPx
      : viewportWidthPx
  const thumbWidthPercent =
    minimap.trackWidth === 0
      ? 0
      : (minimap.viewportWidth / minimap.trackWidth) * 100
  const thumbOverlayWidthPx = (thumbWidthPercent / 100) * trackWidthPx
  const thumbOverlayLeftPx =
    viewportWidthPx > 0 ? (viewportWidthPx - thumbOverlayWidthPx) / 2 : 0

  return {
    segmentHeightPx,
    trackWidthPx,
    thumbOverlayLeftPx,
    thumbOverlayWidthPx,
  }
}

/**
 * `scrollLeft` is the rail's native scroll position (0 = start). Everything here is read-only
 * bookkeeping for the minimap thumb; nothing in this module drives the rail's scroll position.
 */
export function computeMinimapLayout(
  minimap: MinimapState,
  scrollLeft: number,
  viewportWidthPx: number,
  tileWidthPx: number,
): MinimapLayout {
  const base = computeMinimapStaticLayout(minimap, viewportWidthPx, tileWidthPx)
  const maxScroll = Math.max(minimap.trackWidth - minimap.viewportWidth, 0)
  const clampedScrollLeft = clamp(scrollLeft, 0, maxScroll)
  const thumbLeftPercent =
    minimap.trackWidth === 0
      ? 0
      : (clampedScrollLeft / minimap.trackWidth) * 100
  const thumbLeftOnTrackPx = (thumbLeftPercent / 100) * base.trackWidthPx
  const trackOffsetPx = base.thumbOverlayLeftPx - thumbLeftOnTrackPx

  return {
    ...base,
    trackOffsetPx,
  }
}

/** Imperative minimap track motion only (translateX); thumb overlay stays React-driven. */
export function applyMinimapTrackMotion(
  minimap: MinimapState,
  scrollLeft: number,
  viewportWidthPx: number,
  tileWidthPx: number,
  trackElement: HTMLElement | null,
) {
  if (!trackElement) {
    return
  }

  const { trackOffsetPx } = computeMinimapLayout(
    minimap,
    scrollLeft,
    viewportWidthPx,
    tileWidthPx,
  )
  trackElement.style.transform = `translateX(${trackOffsetPx}px)`
}

export function getGallerySlides(track: HTMLOListElement) {
  return Array.from(track.children).filter(
    (child): child is HTMLLIElement =>
      child instanceof HTMLLIElement && child.dataset.gallerySlide === 'true',
  )
}
