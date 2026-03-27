import { useEffect, useRef, useState } from 'react'
import { useHotkey } from '@tanstack/react-hotkeys'

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '#/components/ui/tooltip'

type CarouselPageProps = {
  itemCount: number
}

type CarouselItem = {
  id: string
  index: number
  label: string
}

type MeasuredMinimapSlide = {
  id: string
  label: string
  left: number
  width: number
}

type MinimapState = {
  trackWidth: number
  viewportWidth: number
  slideSize: number
  targetOffsets: Array<number>
  slides: Array<MeasuredMinimapSlide>
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

function findClosestIndex(value: number, values: Array<number>) {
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

function isTextEditableElement(element: EventTarget | null) {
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

function createItemLabel(index: number) {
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

function createCarouselItems(itemCount: number): Array<CarouselItem> {
  return Array.from({ length: itemCount }, (_, index) => ({
    id: `item-${index + 1}`,
    index,
    label: createItemLabel(index),
  }))
}

export function CarouselPage({ itemCount }: CarouselPageProps) {
  const minimapTileWidth = 56
  const minimapTileHeight = (minimapTileWidth * 3) / 4
  const springPrecision = 0.1
  const springStiffness = 320
  const springDamping = 27
  const items = createCarouselItems(itemCount)
  const [activeIndex, setActiveIndex] = useState(0)
  const [minimap, setMinimap] = useState<MinimapState>({
    trackWidth: 0,
    viewportWidth: 0,
    slideSize: 0,
    targetOffsets: [],
    slides: [],
  })
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const trackRef = useRef<HTMLOListElement | null>(null)
  const minimapViewportRef = useRef<HTMLDivElement | null>(null)
  const animationFrameRef = useRef<number | null>(null)
  const visualCommitFrameRef = useRef<number | null>(null)
  const previousAnimationTimeRef = useRef<number | null>(null)
  const currentOffsetRef = useRef(0)
  const pendingVisualOffsetRef = useRef(0)
  const targetOffsetRef = useRef(0)
  const velocityRef = useRef(0)
  const offsetBoundsRef = useRef({ min: 0, max: 0 })
  const targetOffsetsRef = useRef<Array<number>>([])
  const hasMeasuredRef = useRef(false)
  const [minimapViewportWidth, setMinimapViewportWidth] = useState(0)
  const [currentOffset, setCurrentOffset] = useState(0)
  const [targetOffset, setTargetOffset] = useState(0)
  const [minimapTooltipsDisabled, setMinimapTooltipsDisabled] = useState(false)

  const getCarouselCards = (track: HTMLOListElement) =>
    Array.from(track.children).filter(
      (child): child is HTMLLIElement =>
        child instanceof HTMLLIElement && child.dataset.card === 'true',
    )

  const stopSpringAnimation = () => {
    if (animationFrameRef.current !== null) {
      window.cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
  }

  const applyTrackTransform = (offset: number) => {
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${offset}px, 0, 0)`
    }
  }

  const scheduleVisualOffsetCommit = (offset: number) => {
    pendingVisualOffsetRef.current = offset
    applyTrackTransform(offset)

    if (visualCommitFrameRef.current !== null) {
      return
    }

    visualCommitFrameRef.current = window.requestAnimationFrame(() => {
      visualCommitFrameRef.current = null
      setCurrentOffset((currentValue) =>
        Math.abs(currentValue - pendingVisualOffsetRef.current) <
        springPrecision
          ? currentValue
          : pendingVisualOffsetRef.current,
      )
    })
  }

  const updateTargetOffset = (nextOffset: number) => {
    const clampedOffset = clamp(
      nextOffset,
      offsetBoundsRef.current.min,
      offsetBoundsRef.current.max,
    )

    targetOffsetRef.current = clampedOffset
    setTargetOffset((currentTarget) =>
      Math.abs(currentTarget - clampedOffset) < springPrecision
        ? currentTarget
        : clampedOffset,
    )

    if (targetOffsetsRef.current.length > 0) {
      setActiveIndex(findClosestIndex(clampedOffset, targetOffsetsRef.current))
    }
  }

  const snapToIndex = (index: number) => {
    const offsets = targetOffsetsRef.current

    if (offsets.length === 0) {
      return
    }

    const boundedIndex = clamp(index, 0, offsets.length - 1)
    setActiveIndex(boundedIndex)
    updateTargetOffset(offsets[boundedIndex] ?? 0)
  }

  const syncViewportState = () => {
    const viewport = viewportRef.current
    const track = trackRef.current

    if (!viewport || !track) {
      return
    }

    const cards = getCarouselCards(track)
    const measuredItems = items.slice(0, cards.length)

    if (measuredItems.length === 0) {
      return
    }

    const viewportWidth = viewport.clientWidth
    const trackWidth = track.scrollWidth
    const minTranslate = Math.min(0, viewportWidth - trackWidth)
    const maxTranslate = 0
    const targetOffsets = cards.map((card) =>
      clamp(
        viewportWidth / 2 - (card.offsetLeft + card.offsetWidth / 2),
        minTranslate,
        maxTranslate,
      ),
    )
    const boundedMinOffset = Math.min(...targetOffsets)
    const boundedMaxOffset = Math.max(...targetOffsets)

    offsetBoundsRef.current = {
      min: boundedMinOffset,
      max: boundedMaxOffset,
    }
    targetOffsetsRef.current = targetOffsets

    setActiveIndex((currentIndex) =>
      clamp(currentIndex, 0, Math.max(measuredItems.length - 1, 0)),
    )

    setMinimap({
      trackWidth,
      viewportWidth,
      slideSize: cards[0]?.offsetWidth ?? 0,
      targetOffsets,
      slides: cards.map((card, index) => ({
        id: measuredItems[index]?.id ?? `item-${index + 1}`,
        label: measuredItems[index]?.label ?? `Item ${index + 1}`,
        left: trackWidth === 0 ? 0 : (card.offsetLeft / trackWidth) * 100,
        width: trackWidth === 0 ? 0 : (card.offsetWidth / trackWidth) * 100,
      })),
    })

    if (!hasMeasuredRef.current) {
      return
    }

    const clampedCurrentOffset = clamp(
      currentOffsetRef.current,
      boundedMinOffset,
      boundedMaxOffset,
    )
    const clampedTargetOffset = clamp(
      targetOffsetRef.current,
      boundedMinOffset,
      boundedMaxOffset,
    )

    if (Math.abs(clampedCurrentOffset - currentOffsetRef.current) >= 0.01) {
      currentOffsetRef.current = clampedCurrentOffset
      scheduleVisualOffsetCommit(clampedCurrentOffset)
    }

    if (Math.abs(clampedTargetOffset - targetOffsetRef.current) >= 0.01) {
      targetOffsetRef.current = clampedTargetOffset
      setTargetOffset(clampedTargetOffset)
    }
  }

  const syncMinimapViewportWidth = () => {
    const minimapViewport = minimapViewportRef.current

    if (!minimapViewport) {
      return
    }

    setMinimapViewportWidth(minimapViewport.clientWidth)
  }

  useEffect(() => {
    setActiveIndex((currentIndex) =>
      items.length === 0 ? 0 : Math.min(currentIndex, items.length - 1),
    )
  }, [items.length])

  useEffect(() => {
    return () => {
      stopSpringAnimation()

      if (visualCommitFrameRef.current !== null) {
        window.cancelAnimationFrame(visualCommitFrameRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const viewport = viewportRef.current
    const track = trackRef.current

    if (!viewport || !track) {
      return
    }

    const sync = () => {
      syncViewportState()
    }

    sync()

    const resizeObserver = new ResizeObserver(sync)
    resizeObserver.observe(viewport)
    resizeObserver.observe(track)

    getCarouselCards(track).forEach((card) => {
      resizeObserver.observe(card)
    })

    return () => {
      resizeObserver.disconnect()
    }
  }, [items.length])

  useEffect(() => {
    const syncMeasurements = () => {
      syncViewportState()
      syncMinimapViewportWidth()
    }

    syncMeasurements()

    window.addEventListener('resize', syncMeasurements)
    window.visualViewport?.addEventListener('resize', syncMeasurements)

    return () => {
      window.removeEventListener('resize', syncMeasurements)
      window.visualViewport?.removeEventListener('resize', syncMeasurements)
    }
  }, [items.length])

  useEffect(() => {
    const minimapViewport = minimapViewportRef.current

    if (!minimapViewport) {
      return
    }

    const syncMeasurements = () => {
      syncMinimapViewportWidth()
    }

    syncMeasurements()

    const resizeObserver = new ResizeObserver(syncMeasurements)
    resizeObserver.observe(minimapViewport)

    return () => {
      resizeObserver.disconnect()
    }
  }, [items.length])

  useEffect(() => {
    const offsets = minimap.targetOffsets

    if (offsets.length === 0) {
      return
    }

    if (!hasMeasuredRef.current) {
      hasMeasuredRef.current = true
      const initialOffset =
        offsets[clamp(activeIndex, 0, offsets.length - 1)] ?? 0

      currentOffsetRef.current = initialOffset
      pendingVisualOffsetRef.current = initialOffset
      targetOffsetRef.current = initialOffset
      velocityRef.current = 0
      previousAnimationTimeRef.current = null
      setCurrentOffset(initialOffset)
      setTargetOffset(initialOffset)
      applyTrackTransform(initialOffset)
    }
  }, [activeIndex, minimap.targetOffsets])

  useEffect(() => {
    if (!hasMeasuredRef.current) {
      return
    }

    if (
      Math.abs(targetOffsetRef.current - currentOffsetRef.current) <
        springPrecision &&
      Math.abs(velocityRef.current) < springPrecision
    ) {
      currentOffsetRef.current = targetOffsetRef.current
      velocityRef.current = 0
      scheduleVisualOffsetCommit(targetOffsetRef.current)
      return
    }

    stopSpringAnimation()
    previousAnimationTimeRef.current = null

    const step = (time: number) => {
      const previousTime = previousAnimationTimeRef.current ?? time
      const deltaSeconds = Math.min((time - previousTime) / 1000, 0.064)
      const displacement = targetOffsetRef.current - currentOffsetRef.current
      const acceleration =
        displacement * springStiffness - velocityRef.current * springDamping
      const nextVelocity = velocityRef.current + acceleration * deltaSeconds
      const nextOffset = currentOffsetRef.current + nextVelocity * deltaSeconds

      previousAnimationTimeRef.current = time

      if (
        Math.abs(targetOffsetRef.current - nextOffset) < springPrecision &&
        Math.abs(nextVelocity) < springPrecision
      ) {
        currentOffsetRef.current = targetOffsetRef.current
        velocityRef.current = 0
        setCurrentOffset(targetOffsetRef.current)
        animationFrameRef.current = null
        return
      }

      currentOffsetRef.current = nextOffset
      velocityRef.current = nextVelocity
      scheduleVisualOffsetCommit(nextOffset)
      animationFrameRef.current = window.requestAnimationFrame(step)
    }

    animationFrameRef.current = window.requestAnimationFrame(step)

    return stopSpringAnimation
  }, [springDamping, springStiffness, targetOffset])

  const maxScroll = Math.max(minimap.trackWidth - minimap.viewportWidth, 0)
  const virtualScrollLeft = clamp(-currentOffset, 0, maxScroll)
  const minimapThumbWidth =
    minimap.trackWidth === 0
      ? 0
      : (minimap.viewportWidth / minimap.trackWidth) * 100
  const minimapThumbLeft =
    minimap.trackWidth === 0
      ? 0
      : (virtualScrollLeft / minimap.trackWidth) * 100
  const minimapTrackWidth =
    minimap.trackWidth > 0 && minimap.slideSize > 0
      ? (minimap.trackWidth / minimap.slideSize) * minimapTileWidth
      : minimapViewportWidth
  const minimapRailHeight = minimapTileHeight
  const minimapThumbWidthPx = (minimapThumbWidth / 100) * minimapTrackWidth
  const minimapThumbLeftPx = (minimapThumbLeft / 100) * minimapTrackWidth
  const minimapWindowLeft =
    minimapViewportWidth > 0
      ? (minimapViewportWidth - minimapThumbWidthPx) / 2
      : 0
  const minimapTrackOffset = minimapWindowLeft - minimapThumbLeftPx

  const handleArrowNavigation = (event: KeyboardEvent, direction: -1 | 1) => {
    if (
      isTextEditableElement(event.target) ||
      isTextEditableElement(document.activeElement)
    ) {
      return
    }

    setMinimapTooltipsDisabled(true)
    snapToIndex(activeIndex + direction)
  }

  const enableMinimapTooltips = () => {
    setMinimapTooltipsDisabled((currentValue) =>
      currentValue ? false : currentValue,
    )
  }

  const handleMinimapPointerDown = (
    event: React.PointerEvent<HTMLButtonElement>,
  ) => {
    // Keep keyboard focus styles for tab navigation, but avoid leaving a
    // pointer-clicked minimap button focused when arrow navigation starts.
    event.preventDefault()
  }

  useHotkey('ArrowLeft', (event) => {
    handleArrowNavigation(event, -1)
  })

  useHotkey('ArrowRight', (event) => {
    handleArrowNavigation(event, 1)
  })

  return (
    <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden py-4 [--slide-gap:1.5rem] [--slide-size:min(80vw,56rem)] [--viewport-inset:1rem] sm:py-6 sm:[--slide-gap:2.25rem] sm:[--viewport-inset:1.5rem]">
      <h1 id="carousel-heading" className="sr-only">
        Carousel
      </h1>
      <section
        aria-labelledby="carousel-heading"
        className="flex min-h-0 flex-1 flex-col"
      >
        <div ref={viewportRef} className="min-h-0 flex-1 overflow-hidden">
          <ol
            ref={trackRef}
            className="m-0 flex h-full w-full list-none items-stretch gap-[var(--slide-gap)] p-0 pb-1 will-change-transform"
            style={{
              paddingInline:
                'max(var(--viewport-inset), calc((100% - var(--slide-size)) / 2))',
            }}
          >
            {items.map((item) => (
              <li
                key={item.id}
                id={`carousel-card-${item.id}`}
                data-card="true"
                className="grid h-full shrink-0 basis-[var(--slide-size)] grid-rows-[auto_minmax(0,1fr)]"
                aria-current={item.index === activeIndex ? 'true' : undefined}
              >
                <header className="mb-2 flex shrink-0 items-center justify-between text-[0.65rem] uppercase tracking-wide text-neutral-500">
                  <span>{item.label}</span>
                  <span>
                    {item.index + 1}/{items.length}
                  </span>
                </header>
                <div className="min-h-0 aspect-4/3 h-full border border-neutral-300 bg-neutral-100" />
              </li>
            ))}
            <li
              aria-hidden="true"
              className="pointer-events-none h-full shrink-0 basis-[var(--slide-size)] opacity-0"
            />
          </ol>
        </div>
      </section>

      <nav
        aria-labelledby="carousel-minimap-heading"
        className="relative left-1/2 shrink-0 w-screen -translate-x-1/2 pt-4"
        onPointerEnter={enableMinimapTooltips}
        onPointerMove={enableMinimapTooltips}
      >
        <h2 id="carousel-minimap-heading" className="sr-only">
          Minimap
        </h2>
        <div ref={minimapViewportRef} className="relative overflow-hidden">
          <div
            className="relative"
            style={{
              height: `${minimapRailHeight}px`,
              width: `${minimapTrackWidth}px`,
              transform: `translateX(${minimapTrackOffset}px)`,
            }}
          >
            <TooltipProvider delay={0}>
              {minimap.slides.map((slide, index) => (
                <Tooltip key={slide.id} disabled={minimapTooltipsDisabled}>
                  <TooltipTrigger
                    render={
                      <button
                        type="button"
                        className={`absolute top-0 cursor-pointer border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
                          minimapTooltipsDisabled
                            ? ''
                            : 'hover:border-neutral-500 '
                        }${
                          index === activeIndex
                            ? 'border-blue-500 bg-blue-200'
                            : 'border-neutral-300 bg-neutral-100'
                        }`}
                        style={{
                          left: `${slide.left}%`,
                          width: `${slide.width}%`,
                          height: `${minimapTileHeight}px`,
                        }}
                      />
                    }
                    onPointerDown={handleMinimapPointerDown}
                    onClick={() => snapToIndex(index)}
                    aria-label={`Go to ${slide.label}`}
                    aria-pressed={index === activeIndex}
                    delay={80}
                    disabled={minimapTooltipsDisabled}
                  />
                  <TooltipContent>{slide.label}</TooltipContent>
                </Tooltip>
              ))}
            </TooltipProvider>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 border border-blue-500 bg-blue-500/5"
            style={{
              left: `${minimapWindowLeft}px`,
              width: `${minimapThumbWidthPx}px`,
            }}
          />
        </div>
      </nav>
    </main>
  )
}
