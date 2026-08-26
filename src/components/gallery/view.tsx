import type { PointerEvent } from 'react'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Frame } from './frame'
import { Minimap } from './minimap'
import { Rail } from './rail'
import { SLIDES } from './slides'
import type { MinimapState } from './types'
import {
  applyMinimapTrackMotion,
  clamp,
  computeMinimapStaticLayout,
  createGallerySlides,
  getGallerySlides,
  isTextEditableElement,
} from './utils'

const EmptySlideComponent = () => null

export function View() {
  const minimapTileWidth = 56
  const items = useMemo(() => createGallerySlides(SLIDES), [])
  const [activeIndex, setActiveIndex] = useState(0)
  const [minimap, setMinimap] = useState<MinimapState>({
    trackWidth: 0,
    viewportWidth: 0,
    slideSize: 0,
    slides: [],
  })
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const trackRef = useRef<HTMLOListElement | null>(null)
  const minimapViewportRef = useRef<HTMLDivElement | null>(null)
  const minimapTrackMotionRef = useRef<HTMLDivElement | null>(null)
  const scrollDomFrameRef = useRef<number | null>(null)
  const minimapRef = useRef(minimap)
  minimapRef.current = minimap
  const [minimapViewportWidth, setMinimapViewportWidth] = useState(0)
  const minimapViewportWidthRef = useRef(minimapViewportWidth)
  minimapViewportWidthRef.current = minimapViewportWidth
  const [minimapTooltipsDisabled, setMinimapTooltipsDisabled] = useState(false)

  const syncViewportState = () => {
    const viewport = viewportRef.current
    const track = trackRef.current

    if (!viewport || !track) {
      return
    }

    const slides = getGallerySlides(track)
    const measuredItems = items.slice(0, slides.length)

    if (measuredItems.length === 0) {
      return
    }

    const viewportWidth = viewport.clientWidth
    const trackWidth = track.scrollWidth

    setMinimap({
      trackWidth,
      viewportWidth,
      slideSize: slides[0]?.offsetWidth ?? 0,
      slides: slides.map((slide, index) => ({
        id: measuredItems[index]?.id ?? `slide-${index + 1}`,
        title: measuredItems[index]?.title ?? '',
        Component: measuredItems[index]?.Component ?? EmptySlideComponent,
        left: trackWidth === 0 ? 0 : (slide.offsetLeft / trackWidth) * 100,
        width: trackWidth === 0 ? 0 : (slide.offsetWidth / trackWidth) * 100,
      })),
    })
  }

  const syncMinimapViewportWidth = () => {
    const minimapViewport = minimapViewportRef.current

    if (!minimapViewport) {
      return
    }

    setMinimapViewportWidth(minimapViewport.clientWidth)
  }

  /** Only JS-driven scroll in the app: scroll a slide into view by id (minimap click, arrow keys). */
  const snapToIndex = useCallback(
    (index: number) => {
      if (items.length === 0) {
        return
      }

      const boundedIndex = clamp(index, 0, items.length - 1)
      const slide = items[boundedIndex]

      document.getElementById(`gallery-slide-${slide.id}`)?.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      })
    },
    [items],
  )

  useEffect(() => {
    setActiveIndex((currentIndex) =>
      items.length === 0 ? 0 : Math.min(currentIndex, items.length - 1),
    )

    const viewport = viewportRef.current
    const track = trackRef.current
    const minimapViewport = minimapViewportRef.current

    const syncRailAndMinimap = () => {
      syncViewportState()
      syncMinimapViewportWidth()
    }

    const observers: Array<ResizeObserver> = []

    if (viewport && track) {
      const railObserver = new ResizeObserver(syncRailAndMinimap)
      railObserver.observe(viewport)
      railObserver.observe(track)
      getGallerySlides(track).forEach((slide) => {
        railObserver.observe(slide)
      })
      observers.push(railObserver)
    }

    if (minimapViewport) {
      const minimapObserver = new ResizeObserver(syncMinimapViewportWidth)
      minimapObserver.observe(minimapViewport)
      observers.push(minimapObserver)
    }

    syncRailAndMinimap()

    window.addEventListener('resize', syncRailAndMinimap)
    window.visualViewport?.addEventListener('resize', syncRailAndMinimap)

    return () => {
      for (const observer of observers) {
        observer.disconnect()
      }
      window.removeEventListener('resize', syncRailAndMinimap)
      window.visualViewport?.removeEventListener('resize', syncRailAndMinimap)
    }
  }, [items.length])

  /** Passive: reads the rail's native scroll position to sync the minimap thumb. Never sets scrollLeft. */
  useEffect(() => {
    const viewport = viewportRef.current

    if (!viewport) {
      return
    }

    const flush = () => {
      scrollDomFrameRef.current = null
      applyMinimapTrackMotion(
        minimapRef.current,
        viewport.scrollLeft,
        minimapViewportWidthRef.current,
        minimapTileWidth,
        minimapTrackMotionRef.current,
      )
    }

    const onScroll = () => {
      if (scrollDomFrameRef.current !== null) {
        return
      }
      scrollDomFrameRef.current = window.requestAnimationFrame(flush)
    }

    viewport.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      viewport.removeEventListener('scroll', onScroll)
      if (scrollDomFrameRef.current !== null) {
        window.cancelAnimationFrame(scrollDomFrameRef.current)
        scrollDomFrameRef.current = null
      }
    }
  }, [])

  /** Passive: which slide is centered in the rail drives minimap highlighting. Never scrolls anything. */
  useEffect(() => {
    const viewport = viewportRef.current
    const track = trackRef.current

    if (!viewport || !track) {
      return
    }

    const slideEls = getGallerySlides(track)

    if (slideEls.length === 0) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting)

        if (!hit) {
          return
        }

        const index = slideEls.indexOf(hit.target as HTMLLIElement)

        if (index !== -1) {
          setActiveIndex(index)
        }
      },
      {
        root: viewport,
        rootMargin: '0px -50% 0px -50%',
        threshold: 0,
      },
    )

    slideEls.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [items.length])

  const minimapStaticLayout = useMemo(
    () =>
      computeMinimapStaticLayout(
        minimap,
        minimapViewportWidth,
        minimapTileWidth,
      ),
    [minimap, minimapViewportWidth, minimapTileWidth],
  )

  useLayoutEffect(() => {
    applyMinimapTrackMotion(
      minimap,
      viewportRef.current?.scrollLeft ?? 0,
      minimapViewportWidth,
      minimapTileWidth,
      minimapTrackMotionRef.current,
    )
  }, [minimap, minimapTileWidth, minimapViewportWidth])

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

  const enableMinimapTooltips = useCallback(() => {
    setMinimapTooltipsDisabled((currentValue) =>
      currentValue ? false : currentValue,
    )
  }, [])

  const handleMinimapPointerDown = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      event.preventDefault()
    },
    [],
  )

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        handleArrowNavigation(event, -1)
      } else if (event.key === 'ArrowRight') {
        handleArrowNavigation(event, 1)
      }
    }

    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  })

  return (
    <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden py-2 [--slide-gap:1.5rem] [--viewport-inset:1rem] sm:py-3 sm:[--slide-gap:2.25rem] sm:[--viewport-inset:1.5rem] print:contents">
      <h1 id="gallery-view-heading" className="sr-only">
        Gallery
      </h1>
      <section
        aria-labelledby="gallery-view-heading"
        className="flex min-h-0 flex-1 flex-col print:contents"
      >
        <Rail viewportRef={viewportRef} trackRef={trackRef}>
          <Frame items={items} activeIndex={activeIndex} />
        </Rail>
      </section>

      <Minimap
        viewportRef={minimapViewportRef}
        trackMotionRef={minimapTrackMotionRef}
        minimap={minimap}
        staticLayout={minimapStaticLayout}
        activeIndex={activeIndex}
        tooltipsDisabled={minimapTooltipsDisabled}
        onResumeTooltips={enableMinimapTooltips}
        onSegmentPointerDown={handleMinimapPointerDown}
        onSelectIndex={snapToIndex}
      />
    </main>
  )
}
