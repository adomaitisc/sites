import type { MinimapState, SandboxItem, SandboxMinimapLayout } from './types'

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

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

export function createSandboxItems(itemCount: number): Array<SandboxItem> {
  return Array.from({ length: itemCount }, (_, index) => ({
    id: `sandbox-${index + 1}`,
    index,
    label: createItemLabel(index),
  }))
}

export function computeSandboxMinimapLayout(
  minimap: MinimapState,
  currentOffset: number,
  viewportWidthPx: number,
  tileWidthPx: number,
): SandboxMinimapLayout {
  const segmentHeightPx = (tileWidthPx * 3) / 4
  const maxScroll = Math.max(minimap.trackWidth - minimap.viewportWidth, 0)
  const virtualScrollLeft = clamp(-currentOffset, 0, maxScroll)
  const thumbWidthPercent =
    minimap.trackWidth === 0
      ? 0
      : (minimap.viewportWidth / minimap.trackWidth) * 100
  const thumbLeftPercent =
    minimap.trackWidth === 0
      ? 0
      : (virtualScrollLeft / minimap.trackWidth) * 100
  const trackWidthPx =
    minimap.trackWidth > 0 && minimap.slideSize > 0
      ? (minimap.trackWidth / minimap.slideSize) * tileWidthPx
      : viewportWidthPx
  const thumbOverlayWidthPx = (thumbWidthPercent / 100) * trackWidthPx
  const thumbLeftOnTrackPx = (thumbLeftPercent / 100) * trackWidthPx
  const thumbOverlayLeftPx =
    viewportWidthPx > 0 ? (viewportWidthPx - thumbOverlayWidthPx) / 2 : 0
  const trackOffsetPx = thumbOverlayLeftPx - thumbLeftOnTrackPx

  return {
    segmentHeightPx,
    trackWidthPx,
    trackOffsetPx,
    thumbOverlayLeftPx,
    thumbOverlayWidthPx,
  }
}

export function getSandboxSlides(track: HTMLOListElement) {
  return Array.from(track.children).filter(
    (child): child is HTMLLIElement =>
      child instanceof HTMLLIElement && child.dataset.sandbox === 'true',
  )
}
