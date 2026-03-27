import type { PointerEvent } from 'react'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useHotkey } from '@tanstack/react-hotkeys'

import { Frame } from './frame'
import { Minimap } from './minimap'
import { Rail } from './rail'
import type { MinimapState, ViewProps } from './types'
import type { Engine } from '#/lib/engine/engine'
import { createEngine } from '#/lib/engine/engine'
import {
  applyMinimapTrackMotionFromEngine,
  clamp,
  computeMinimapStaticLayout,
  createGallerySlides,
  findClosestIndex,
  getGallerySlides,
  isTextEditableElement,
} from './utils'

const WHEEL_PAN_SCALE = 1
const SPRING_STIFFNESS = 320
const SPRING_DAMPING = 27
const SPRING_PRECISION = 0.1
/** Below this horizontal movement, pointerup is treated as a tap on the hit-tested slide. */
const TAP_TO_FOCUS_THRESHOLD_PX = 10

export function View({ itemCount }: ViewProps) {
  const minimapTileWidth = 56
  const [slideCount, setSlideCount] = useState(itemCount)

  useEffect(() => {
    setSlideCount(itemCount)
  }, [itemCount])

  const items = useMemo(() => createGallerySlides(slideCount), [slideCount])
  const [activeIndex, setActiveIndex] = useState(0)
  const [minimap, setMinimap] = useState<MinimapState>({
    trackWidth: 0,
    viewportWidth: 0,
    slideSize: 0,
    targetOffsets: [],
    slides: [],
  })
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const cameraRef = useRef<HTMLDivElement | null>(null)
  const trackRef = useRef<HTMLOListElement | null>(null)
  const minimapViewportRef = useRef<HTMLDivElement | null>(null)
  const minimapTrackMotionRef = useRef<HTMLDivElement | null>(null)
  const animationFrameRef = useRef<number | null>(null)
  const wheelDomFrameRef = useRef<number | null>(null)
  const panBoundsRef = useRef({
    minX: 0,
    maxX: 0,
    minY: 0,
    maxY: 0,
  })
  const targetOffsetsRef = useRef<Array<number>>([])
  const hasMeasuredRef = useRef(false)
  const minimapRef = useRef(minimap)
  minimapRef.current = minimap
  const dragDomFrameRef = useRef<number | null>(null)
  const engineRef = useRef<Engine | null>(null)
  if (engineRef.current === null) {
    engineRef.current = createEngine()
  }
  const engine = engineRef.current
  const [minimapViewportWidth, setMinimapViewportWidth] = useState(0)
  const minimapViewportWidthRef = useRef(minimapViewportWidth)
  minimapViewportWidthRef.current = minimapViewportWidth
  /** Bumps when `engine.state.targetX` changes from user/navigation intent so the spring effect restarts. */
  const [viewportTargetRevision, setViewportTargetRevision] = useState(0)
  const [minimapTooltipsDisabled, setMinimapTooltipsDisabled] = useState(false)
  const viewportPointerDownClientXRef = useRef(0)
  /** When set, rail sync will `snapToIndex` after `targetOffsetsRef` includes the new slide. */
  const snapNewSlideIndexRef = useRef<number | null>(null)

  const stopSpringAnimation = () => {
    if (animationFrameRef.current !== null) {
      window.cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
  }

  const cancelDragDomFrame = () => {
    if (dragDomFrameRef.current !== null) {
      window.cancelAnimationFrame(dragDomFrameRef.current)
      dragDomFrameRef.current = null
    }
  }

  const applyCameraTransform = () => {
    if (cameraRef.current) {
      const { x } = engine.state
      cameraRef.current.style.transform = `translate3d(${x}px, 0px, 0)`
    }
  }

  const flushDragCameraAndMinimap = () => {
    applyCameraTransform()
    applyMinimapTrackMotionFromEngine(
      engine,
      minimapRef.current,
      minimapViewportWidthRef.current,
      minimapTileWidth,
      minimapTrackMotionRef.current,
    )
  }

  const scheduleDragDomFlush = () => {
    if (dragDomFrameRef.current !== null) {
      return
    }

    dragDomFrameRef.current = window.requestAnimationFrame(() => {
      dragDomFrameRef.current = null
      if (engine.state.dragPointerId !== null) {
        flushDragCameraAndMinimap()
      }
    })
  }

  const scheduleVisualOffsetCommit = (offset: number) => {
    engine.setCurrent(offset)
    applyCameraTransform()
    applyMinimapTrackMotionFromEngine(
      engine,
      minimapRef.current,
      minimapViewportWidthRef.current,
      minimapTileWidth,
      minimapTrackMotionRef.current,
    )
  }

  const updateTargetOffset = useCallback(
    (nextOffset: number) => {
      const clampedOffset = clamp(
        nextOffset,
        panBoundsRef.current.minX,
        panBoundsRef.current.maxX,
      )

      if (targetOffsetsRef.current.length > 0) {
        setActiveIndex(
          findClosestIndex(clampedOffset, targetOffsetsRef.current),
        )
      }

      if (
        Math.abs(engine.state.targetX - clampedOffset) <
        SPRING_PRECISION
      ) {
        return
      }

      engine.setTarget(clampedOffset)
      setViewportTargetRevision((index) => index + 1)
    },
    [engine],
  )

  const snapToIndex = useCallback(
    (index: number) => {
      const offsets = targetOffsetsRef.current

      if (offsets.length === 0) {
        return
      }

      const boundedIndex = clamp(index, 0, offsets.length - 1)
      updateTargetOffset(offsets[boundedIndex] ?? 0)
    },
    [updateTargetOffset],
  )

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

    const minX = Math.min(0, viewportWidth - trackWidth)
    const maxX = 0

    panBoundsRef.current = { minX, maxX, minY: 0, maxY: 0 }

    const targetOffsets = slides.map((slide) => {
      const cx = slide.offsetLeft + slide.offsetWidth / 2
      return clamp(viewportWidth / 2 - cx, minX, maxX)
    })
    targetOffsetsRef.current = targetOffsets

    if (targetOffsets.length > 0) {
      setActiveIndex((current) =>
        clamp(current, 0, Math.max(measuredItems.length - 1, 0)),
      )
    } else {
      setActiveIndex(0)
    }

    setMinimap({
      trackWidth,
      viewportWidth,
      slideSize: slides[0]?.offsetWidth ?? 0,
      targetOffsets,
      slides: slides.map((slide, index) => ({
        id: measuredItems[index]?.id ?? `slide-${index + 1}`,
        label: measuredItems[index]?.label ?? `Slide ${index + 1}`,
        left: trackWidth === 0 ? 0 : (slide.offsetLeft / trackWidth) * 100,
        width: trackWidth === 0 ? 0 : (slide.offsetWidth / trackWidth) * 100,
      })),
    })

    if (!hasMeasuredRef.current) {
      return
    }

    const clampedX = clamp(engine.state.x, minX, maxX)
    const prevTargetX = engine.state.targetX
    const clampedTargetX = clamp(prevTargetX, minX, maxX)

    if (Math.abs(clampedX - engine.state.x) >= 0.01) {
      engine.setCurrent(clampedX)
      scheduleVisualOffsetCommit(clampedX)
    }

    if (Math.abs(clampedTargetX - prevTargetX) >= 0.01) {
      engine.setTarget(clampedTargetX)
      setViewportTargetRevision((index) => index + 1)
    }
  }

  const syncMinimapViewportWidth = () => {
    const minimapViewport = minimapViewportRef.current

    if (!minimapViewport) {
      return
    }

    setMinimapViewportWidth(minimapViewport.clientWidth)
  }

  const wheelHelperRef = useRef({
    stopSpringAnimation,
    applyCameraTransform,
    flushMinimapMotion: () => {},
    getPanBounds: () => panBoundsRef.current,
  })

  useLayoutEffect(() => {
    wheelHelperRef.current.stopSpringAnimation = stopSpringAnimation
    wheelHelperRef.current.applyCameraTransform = applyCameraTransform
    wheelHelperRef.current.flushMinimapMotion = () => {
      applyMinimapTrackMotionFromEngine(
        engine,
        minimapRef.current,
        minimapViewportWidthRef.current,
        minimapTileWidth,
        minimapTrackMotionRef.current,
      )
    }
    wheelHelperRef.current.getPanBounds = () => panBoundsRef.current
  })

  useEffect(() => {
    const viewport = viewportRef.current

    if (!viewport) {
      return
    }

    const cancelWheelDomFrame = () => {
      if (wheelDomFrameRef.current !== null) {
        window.cancelAnimationFrame(wheelDomFrameRef.current)
        wheelDomFrameRef.current = null
      }
    }

    const flushWheelDom = () => {
      wheelDomFrameRef.current = null
      const h = wheelHelperRef.current
      h.applyCameraTransform()
      h.flushMinimapMotion()
    }

    const scheduleWheelDom = () => {
      if (wheelDomFrameRef.current !== null) {
        return
      }

      wheelDomFrameRef.current = window.requestAnimationFrame(flushWheelDom)
    }

    const onWheel = (e: WheelEvent) => {
      if (isTextEditableElement(e.target)) {
        return
      }

      if (
        e.target instanceof Element &&
        e.target.closest(
          'button, a, input, textarea, select, [contenteditable="true"]',
        )
      ) {
        return
      }

      if (e.ctrlKey || e.metaKey) {
        return
      }

      e.preventDefault()

      const h = wheelHelperRef.current

      h.stopSpringAnimation()
      engine.resetVelocity()

      engine.panBy(
        e.deltaX * WHEEL_PAN_SCALE,
        e.deltaY * WHEEL_PAN_SCALE,
        h.getPanBounds(),
      )

      engine.setTarget(engine.state.x)

      scheduleWheelDom()
    }

    viewport.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      viewport.removeEventListener('wheel', onWheel)
      cancelWheelDomFrame()
    }
  }, [])

  useEffect(() => {
    setActiveIndex((currentIndex) =>
      items.length === 0 ? 0 : Math.min(currentIndex, items.length - 1),
    )

    const viewport = viewportRef.current
    const track = trackRef.current
    const minimapViewport = minimapViewportRef.current

    const syncRail = () => {
      syncViewportState()
    }

    const syncMinimapWidth = () => {
      syncMinimapViewportWidth()
    }

    const syncRailAndMinimap = () => {
      syncViewportState()
      syncMinimapViewportWidth()
    }

    const observers: Array<ResizeObserver> = []

    if (viewport && track) {
      syncRail()
      const railObserver = new ResizeObserver(syncRail)
      railObserver.observe(viewport)
      railObserver.observe(track)
      getGallerySlides(track).forEach((slide) => {
        railObserver.observe(slide)
      })
      observers.push(railObserver)
    }

    if (minimapViewport) {
      syncMinimapWidth()
      const minimapObserver = new ResizeObserver(syncMinimapWidth)
      minimapObserver.observe(minimapViewport)
      observers.push(minimapObserver)
    }

    syncRailAndMinimap()

    const pendingSnap = snapNewSlideIndexRef.current
    if (pendingSnap !== null) {
      const offsets = targetOffsetsRef.current
      if (offsets.length > pendingSnap) {
        snapNewSlideIndexRef.current = null
        snapToIndex(pendingSnap)
      }
    }

    window.addEventListener('resize', syncRailAndMinimap)
    window.visualViewport?.addEventListener('resize', syncRailAndMinimap)

    return () => {
      for (const observer of observers) {
        observer.disconnect()
      }
      window.removeEventListener('resize', syncRailAndMinimap)
      window.visualViewport?.removeEventListener('resize', syncRailAndMinimap)
    }
  }, [items.length, snapToIndex])

  useEffect(() => {
    return () => {
      stopSpringAnimation()
      cancelDragDomFrame()
      if (wheelDomFrameRef.current !== null) {
        window.cancelAnimationFrame(wheelDomFrameRef.current)
        wheelDomFrameRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    const offsets = minimap.targetOffsets

    if (offsets.length === 0) {
      return
    }

    if (!hasMeasuredRef.current) {
      hasMeasuredRef.current = true
      const initialOffset =
        offsets[clamp(activeIndex, 0, offsets.length - 1)] ?? 0

      engine.setCurrent(initialOffset)
      engine.setTarget(initialOffset)
      engine.resetVelocity()
      engine.resetSpringClock()
      applyCameraTransform()
      applyMinimapTrackMotionFromEngine(
        engine,
        minimapRef.current,
        minimapViewportWidthRef.current,
        minimapTileWidth,
        minimapTrackMotionRef.current,
      )
      setViewportTargetRevision((index) => index + 1)
    }
  }, [activeIndex, minimap.targetOffsets])

  useEffect(() => {
    if (!hasMeasuredRef.current) {
      return
    }

    const { targetX, x, velocityX } = engine.state

    if (
      Math.abs(targetX - x) < SPRING_PRECISION &&
      Math.abs(velocityX) < SPRING_PRECISION
    ) {
      engine.resetVelocity()
      scheduleVisualOffsetCommit(targetX)
      return
    }

    stopSpringAnimation()
    engine.resetSpringClock()

    const step = (time: number) => {
      const settled = engine.stepSpring(
        time,
        SPRING_STIFFNESS,
        SPRING_DAMPING,
        SPRING_PRECISION,
      )

      if (settled) {
        scheduleVisualOffsetCommit(engine.state.targetX)
        animationFrameRef.current = null
        return
      }

      scheduleVisualOffsetCommit(engine.state.x)
      animationFrameRef.current = window.requestAnimationFrame(step)
    }

    animationFrameRef.current = window.requestAnimationFrame(step)

    return stopSpringAnimation
  }, [engine, viewportTargetRevision])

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
    applyMinimapTrackMotionFromEngine(
      engine,
      minimap,
      minimapViewportWidth,
      minimapTileWidth,
      minimapTrackMotionRef.current,
    )
  }, [minimap, minimapTileWidth, minimapViewportWidth, engine])

  const updateTargetOffsetRef = useRef(updateTargetOffset)
  updateTargetOffsetRef.current = updateTargetOffset

  const handleViewportPointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0) {
        return
      }

      const target = event.target as HTMLElement

      if (
        target.closest(
          'button, a, input, textarea, select, [contenteditable="true"]',
        )
      ) {
        return
      }

      cancelDragDomFrame()
      viewportPointerDownClientXRef.current = event.clientX
      engine.beginDrag(event.pointerId, event.clientX)
      stopSpringAnimation()
      event.currentTarget.setPointerCapture(event.pointerId)
    },
    [],
  )

  const handleViewportPointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (engine.state.dragPointerId !== event.pointerId) {
        return
      }

      engine.updateDrag(event.clientX, panBoundsRef.current)
      scheduleDragDomFlush()
    },
    [engine],
  )

  const handleViewportPointerUp = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (engine.state.dragPointerId !== event.pointerId) {
        return
      }

      cancelDragDomFrame()
      flushDragCameraAndMinimap()

      engine.endDrag()

      try {
        event.currentTarget.releasePointerCapture(event.pointerId)
      } catch {
        // already released
      }

      const offsets = targetOffsetsRef.current

      if (offsets.length === 0) {
        return
      }

      const tap =
        Math.abs(event.clientX - viewportPointerDownClientXRef.current) <
        TAP_TO_FOCUS_THRESHOLD_PX

      if (tap) {
        const hit = document.elementFromPoint(event.clientX, event.clientY)
        const slideEl = hit?.closest('[data-gallery-slide="true"]')

        if (slideEl instanceof HTMLElement) {
          const picked = Number(slideEl.dataset.slideIndex)
          if (
            Number.isInteger(picked) &&
            picked >= 0 &&
            picked < offsets.length
          ) {
            updateTargetOffsetRef.current(offsets[picked] ?? 0)
            return
          }
        }
      }

      const idx = findClosestIndex(engine.state.x, offsets)
      updateTargetOffsetRef.current(offsets[idx] ?? 0)
    },
    [engine],
  )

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

  const handleAddSlide = useCallback(() => {
    setSlideCount((n) => {
      snapNewSlideIndexRef.current = n
      setActiveIndex(n)
      return n + 1
    })
  }, [])

  const handleMinimapPointerDown = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      event.preventDefault()
    },
    [],
  )

  useHotkey('ArrowLeft', (event) => {
    handleArrowNavigation(event, -1)
  })

  useHotkey('ArrowRight', (event) => {
    handleArrowNavigation(event, 1)
  })

  return (
    <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden py-4 [--slide-gap:1.5rem] [--viewport-inset:1rem] sm:py-6 sm:[--slide-gap:2.25rem] sm:[--viewport-inset:1.5rem]">
      <h1 id="gallery-view-heading" className="sr-only">
        Gallery
      </h1>
      <section
        aria-labelledby="gallery-view-heading"
        className="flex min-h-0 flex-1 flex-col"
      >
        <Rail
          viewportRef={viewportRef}
          cameraRef={cameraRef}
          trackRef={trackRef}
          onViewportPointerDown={handleViewportPointerDown}
          onViewportPointerMove={handleViewportPointerMove}
          onViewportPointerUp={handleViewportPointerUp}
          onViewportPointerCancel={handleViewportPointerUp}
        >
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
        onAddSlide={handleAddSlide}
      />
    </main>
  )
}
