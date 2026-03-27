import type { Engine } from '#/lib/engine/engine'
import { clamp } from '#/lib/engine/utils'
import type {
  MinimapState,
  GallerySlide,
  MinimapLayout,
  MinimapStaticLayout,
} from './types'

export { clamp } from '#/lib/engine/utils'

export function findClosestIndex(value: number, values: Array<number>) {
  if (values.length === 0) {
    return 0
  }

  return values.reduce((closestIndex, candidate, index) => {
    const closestCandidate = values[closestIndex] ?? value

    return Math.abs(candidate - value) < Math.abs(closestCandidate - value)
      ? index
      : closestIndex
  }, 0)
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

const itemNameAdjectives = [
  'Amber',
  'Azure',
  'Bright',
  'Cinder',
  'Copper',
  'Crimson',
  'Golden',
  'Hidden',
  'Ivory',
  'Jade',
  'Lunar',
  'Misty',
  'Nova',
  'Obsidian',
  'Quiet',
  'Radiant',
  'Silver',
  'Solar',
  'Velvet',
  'Verdant',
] as const

const itemNameNouns = [
  'Atlas',
  'Beacon',
  'Bloom',
  'Comet',
  'Crest',
  'Drift',
  'Ember',
  'Field',
  'Grove',
  'Harbor',
  'Horizon',
  'Junction',
  'Lantern',
  'Meadow',
  'Orbit',
  'Passage',
  'Summit',
  'Tide',
  'Vale',
  'Vista',
] as const

export function createItemLabel(index: number) {
  const adjective = itemNameAdjectives[index % itemNameAdjectives.length]
  const noun =
    itemNameNouns[
      Math.floor(index / itemNameAdjectives.length) % itemNameNouns.length
    ]
  const cycle =
    Math.floor(index / (itemNameAdjectives.length * itemNameNouns.length)) + 1
  const baseLabel = `${adjective} ${noun}`

  return cycle === 1 ? baseLabel : `${baseLabel} ${cycle}`
}

export function createGallerySlides(itemCount: number): Array<GallerySlide> {
  return Array.from({ length: itemCount }, (_, index) => ({
    id: `slide-${index + 1}`,
    index,
    label: createItemLabel(index),
  }))
}

export function computeMinimapStaticLayout(
  minimap: MinimapState,
  viewportWidthPx: number,
  tileWidthPx: number,
): MinimapStaticLayout {
  const segmentHeightPx = (tileWidthPx * 3) / 4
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

export function computeMinimapLayout(
  minimap: MinimapState,
  currentOffset: number,
  viewportWidthPx: number,
  tileWidthPx: number,
): MinimapLayout {
  const base = computeMinimapStaticLayout(
    minimap,
    viewportWidthPx,
    tileWidthPx,
  )
  const maxScroll = Math.max(minimap.trackWidth - minimap.viewportWidth, 0)
  const virtualScrollLeft = clamp(-currentOffset, 0, maxScroll)
  const thumbLeftPercent =
    minimap.trackWidth === 0
      ? 0
      : (virtualScrollLeft / minimap.trackWidth) * 100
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
  currentOffset: number,
  viewportWidthPx: number,
  tileWidthPx: number,
  trackElement: HTMLElement | null,
) {
  if (!trackElement) {
    return
  }

  const { trackOffsetPx } = computeMinimapLayout(
    minimap,
    currentOffset,
    viewportWidthPx,
    tileWidthPx,
  )
  trackElement.style.transform = `translateX(${trackOffsetPx}px)`
}

/** Sync minimap rail transform from the shared engine (single camera source). */
export function applyMinimapTrackMotionFromEngine(
  engine: Engine,
  minimap: MinimapState,
  viewportWidthPx: number,
  tileWidthPx: number,
  trackElement: HTMLElement | null,
) {
  applyMinimapTrackMotion(
    minimap,
    engine.state.x,
    viewportWidthPx,
    tileWidthPx,
    trackElement,
  )
}

export function getGallerySlides(track: HTMLOListElement) {
  return Array.from(track.children).filter(
    (child): child is HTMLLIElement =>
      child instanceof HTMLLIElement &&
      child.dataset.gallerySlide === 'true',
  )
}
