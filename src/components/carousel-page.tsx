import { useEffect, useRef, useState } from 'react'
import { useHotkey } from '@tanstack/react-hotkeys'

type CarouselPageProps = {
  itemCount: number
}

type MinimapSlide = {
  left: number
  width: number
}

type MinimapState = {
  scrollLeft: number
  scrollWidth: number
  viewportWidth: number
  slideSize: number
  gapSize: number
  slides: Array<MinimapSlide>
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

export function CarouselPage({ itemCount }: CarouselPageProps) {
  const minimapTileWidth = 56
  const minimapTileHeight = (minimapTileWidth * 3) / 4
  const minimapScrollSettleDelay = 160
  const items = Array.from({ length: itemCount }, (_, index) => index)
  const [activeIndex, setActiveIndex] = useState(0)
  const [pendingMinimapIndex, setPendingMinimapIndex] = useState<number | null>(
    null,
  )
  const [minimap, setMinimap] = useState<MinimapState>({
    scrollLeft: 0,
    scrollWidth: 0,
    viewportWidth: 0,
    slideSize: 0,
    gapSize: 0,
    slides: [],
  })
  const viewportRef = useRef<HTMLOListElement | null>(null)
  const minimapViewportRef = useRef<HTMLDivElement | null>(null)
  const cardRefs = useRef<Array<HTMLLIElement | null>>([])
  const minimapSettleTimeoutRef = useRef<number | null>(null)
  const [minimapViewportWidth, setMinimapViewportWidth] = useState(0)

  const scheduleMinimapSettle = () => {
    if (minimapSettleTimeoutRef.current !== null) {
      window.clearTimeout(minimapSettleTimeoutRef.current)
    }

    minimapSettleTimeoutRef.current = window.setTimeout(() => {
      minimapSettleTimeoutRef.current = null
      setPendingMinimapIndex(null)
    }, minimapScrollSettleDelay)
  }

  const getCarouselCards = (viewport: HTMLOListElement) =>
    Array.from(viewport.children).filter(
      (child): child is HTMLLIElement =>
        child instanceof HTMLLIElement && child.dataset.card === 'true',
    )

  const syncViewportState = (viewport: HTMLOListElement) => {
    const cards = getCarouselCards(viewport)

    if (cards.length === 0) {
      return
    }

    const targetCenter = viewport.scrollLeft + viewport.clientWidth / 2
    const nextIndex = cards.reduce((closestIndex, card, index) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2
      const closestCardCenter =
        cards[closestIndex].offsetLeft + cards[closestIndex].offsetWidth / 2
      const distance = Math.abs(cardCenter - targetCenter)
      const closestDistance = Math.abs(closestCardCenter - targetCenter)

      if (index === 0 || distance < closestDistance) {
        return index
      }

      return closestIndex
    }, 0)

    setActiveIndex((currentIndex) =>
      currentIndex === nextIndex ? currentIndex : nextIndex,
    )

    setMinimap({
      scrollLeft: viewport.scrollLeft,
      scrollWidth: viewport.scrollWidth,
      viewportWidth: viewport.clientWidth,
      slideSize: cards[0]?.offsetWidth ?? 0,
      gapSize:
        cards.length > 1
          ? cards[1].offsetLeft - cards[0].offsetLeft - cards[0].offsetWidth
          : 0,
      slides: cards.map((card) => ({
        left: (card.offsetLeft / viewport.scrollWidth) * 100,
        width: (card.offsetWidth / viewport.scrollWidth) * 100,
      })),
    })
  }

  const scrollToIndex = (index: number) => {
    const boundedIndex = Math.min(Math.max(index, 0), items.length - 1)
    const viewport = viewportRef.current
    const card = cardRefs.current[boundedIndex]

    if (!viewport || !card) {
      return
    }

    const targetLeft =
      card.offsetLeft - (viewport.clientWidth - card.offsetWidth) / 2

    if (Math.abs(viewport.scrollLeft - targetLeft) < 1) {
      setPendingMinimapIndex(null)
      setActiveIndex(boundedIndex)
      return
    }

    setPendingMinimapIndex(boundedIndex)
    scheduleMinimapSettle()

    viewport.scrollTo({
      left: targetLeft,
      behavior: 'smooth',
    })
  }

  const handleScroll = () => {
    const viewport = viewportRef.current

    if (!viewport) {
      return
    }

    syncViewportState(viewport)

    if (pendingMinimapIndex !== null) {
      scheduleMinimapSettle()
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
    cardRefs.current = cardRefs.current.slice(0, items.length)
    setActiveIndex((currentIndex) => Math.min(currentIndex, items.length - 1))
    setPendingMinimapIndex((currentIndex) =>
      currentIndex === null
        ? currentIndex
        : Math.min(currentIndex, items.length - 1),
    )
  }, [items.length])

  useEffect(() => {
    return () => {
      if (minimapSettleTimeoutRef.current !== null) {
        window.clearTimeout(minimapSettleTimeoutRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const viewport = viewportRef.current

    if (!viewport) {
      return
    }

    const sync = () => {
      syncViewportState(viewport)
    }

    sync()

    const resizeObserver = new ResizeObserver(sync)
    resizeObserver.observe(viewport)

    getCarouselCards(viewport).forEach((card) => {
      resizeObserver.observe(card)
    })

    return () => {
      resizeObserver.disconnect()
    }
  }, [items.length])

  useEffect(() => {
    const syncMeasurements = () => {
      const viewport = viewportRef.current

      if (viewport) {
        syncViewportState(viewport)
      }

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

  const minimapThumbWidth =
    minimap.scrollWidth === 0
      ? 0
      : (minimap.viewportWidth / minimap.scrollWidth) * 100
  const minimapThumbLeft =
    minimap.scrollWidth === 0
      ? 0
      : (minimap.scrollLeft / minimap.scrollWidth) * 100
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

  const minimapTrackWidth =
    minimap.scrollWidth > 0 && minimap.slideSize > 0
      ? (minimap.scrollWidth / minimap.slideSize) * minimapTileWidth
      : minimapViewportWidth
  const minimapRailPadding =
    minimap.slideSize > 0
      ? (minimap.gapSize / minimap.slideSize) * minimapTileWidth
      : 0
  const minimapRailHeight = minimapTileHeight + minimapRailPadding * 2
  const minimapThumbWidthPx = (minimapThumbWidth / 100) * minimapTrackWidth
  const minimapThumbLeftPx = (minimapThumbLeft / 100) * minimapTrackWidth
  const minimapWindowLeft =
    minimapViewportWidth > 0
      ? (minimapViewportWidth - minimapThumbWidthPx) / 2
      : 0
  const minimapTrackOffset = minimapWindowLeft - minimapThumbLeftPx
  const isMinimapSettling = pendingMinimapIndex !== null
  const minimapActiveIndex = pendingMinimapIndex ?? activeIndex

  const handleArrowNavigation = (
    event: KeyboardEvent,
    direction: -1 | 1,
  ) => {
    if (
      isTextEditableElement(event.target) ||
      isTextEditableElement(document.activeElement)
    ) {
      return
    }

    scrollToIndex(activeIndex + direction)
  }

  const handleMinimapPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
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
    <main className="flex min-h-0 flex-1 flex-col overflow-hidden py-4 [--slide-gap:1rem] [--slide-size:min(80vw,56rem)] [--viewport-inset:1rem] sm:py-6 sm:[--slide-gap:1.5rem] sm:[--viewport-inset:1.5rem]">
      <h1 id="carousel-heading" className="sr-only">
        Carousel
      </h1>
      <section
        aria-labelledby="carousel-heading"
        className="flex min-h-0 flex-1 flex-col"
      >
        <ol
          ref={viewportRef}
          className="no-scrollbar m-0 flex min-h-0 flex-1 w-full list-none snap-x snap-mandatory items-stretch gap-[var(--slide-gap)] overflow-x-auto p-0 pb-1 scroll-smooth"
          onScroll={handleScroll}
          style={{
            paddingInline:
              'max(var(--viewport-inset), calc((100% - var(--slide-size)) / 2))',
          }}
        >
          {items.map((item) => (
            <li
              key={item}
              id={`carousel-card-${item}`}
              ref={(element) => {
                cardRefs.current[item] = element
              }}
              data-card="true"
              className="grid h-full shrink-0 basis-[var(--slide-size)] snap-center grid-rows-[auto_minmax(0,1fr)]"
              aria-current={item === activeIndex ? 'true' : undefined}
            >
              <header className="mb-2 flex shrink-0 items-center justify-between text-[0.65rem] uppercase tracking-[0.18em] text-neutral-500">
                <span>Carousel</span>
                <span>
                  {item + 1}/{items.length}
                </span>
              </header>
              <div className="min-h-0 aspect-square h-full w-full max-h-full border border-neutral-300 bg-neutral-100" />
            </li>
          ))}
        </ol>
      </section>

      <nav
        aria-labelledby="carousel-minimap-heading"
        className="shrink-0 px-[var(--viewport-inset)] pt-4"
      >
        <h2 id="carousel-minimap-heading" className="sr-only">
          Minimap
        </h2>
        <div
          ref={minimapViewportRef}
          className="relative overflow-hidden bg-neutral-100 ring-1 ring-neutral-300"
        >
          <div
            className="relative"
            style={{
              height: `${minimapRailHeight}px`,
              width: `${minimapTrackWidth}px`,
              transform: `translateX(${minimapTrackOffset}px)`,
            }}
          >
            {minimap.slides.map((slide, index) => (
              <button
                key={index}
                type="button"
                onPointerDown={handleMinimapPointerDown}
                onClick={() => scrollToIndex(index)}
                aria-label={`Go to item ${index + 1}`}
                aria-pressed={index === minimapActiveIndex}
                className={`absolute top-1/2 border -translate-y-1/2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
                  index === minimapActiveIndex
                    ? 'border-neutral-400 bg-neutral-200'
                    : 'border-neutral-300 bg-white'
                } ${
                  isMinimapSettling
                    ? 'cursor-pointer'
                    : index === minimapActiveIndex
                      ? 'cursor-pointer hover:bg-blue-200'
                      : 'cursor-pointer hover:bg-neutral-100'
                }`}
                style={{
                  left: `${slide.left}%`,
                  width: `${slide.width}%`,
                  height: `${minimapTileHeight}px`,
                }}
              />
            ))}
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
