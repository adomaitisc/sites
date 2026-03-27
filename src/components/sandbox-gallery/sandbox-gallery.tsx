import type { PointerEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import { useHotkey } from '@tanstack/react-hotkeys'

import { SandboxMinimap } from './sandbox-minimap'
import { SandboxItem } from './sandbox-item'
import { SandboxRail } from './sandbox-rail'
import type { MinimapState, SandboxGalleryProps } from './types'
import {
  clamp,
  computeSandboxMinimapLayout,
  createSandboxItems,
  findClosestIndex,
  getSandboxSlides,
  isTextEditableElement,
} from './utils'

export function SandboxGallery({ itemCount }: SandboxGalleryProps) {
  const minimapTileWidth = 56
  const springPrecision = 0.1
  const springStiffness = 320
  const springDamping = 27
  const items = createSandboxItems(itemCount)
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

    const slides = getSandboxSlides(track)
    const measuredItems = items.slice(0, slides.length)

    if (measuredItems.length === 0) {
      return
    }

    const viewportWidth = viewport.clientWidth
    const trackWidth = track.scrollWidth
    const minTranslate = Math.min(0, viewportWidth - trackWidth)
    const maxTranslate = 0
    const targetOffsets = slides.map((slide) =>
      clamp(
        viewportWidth / 2 - (slide.offsetLeft + slide.offsetWidth / 2),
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
      slideSize: slides[0]?.offsetWidth ?? 0,
      targetOffsets,
      slides: slides.map((slide, index) => ({
        id: measuredItems[index]?.id ?? `sandbox-${index + 1}`,
        label: measuredItems[index]?.label ?? `Sandbox ${index + 1}`,
        left: trackWidth === 0 ? 0 : (slide.offsetLeft / trackWidth) * 100,
        width: trackWidth === 0 ? 0 : (slide.offsetWidth / trackWidth) * 100,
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
      getSandboxSlides(track).forEach((slide) => {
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

  useEffect(() => {
    return () => {
      stopSpringAnimation()

      if (visualCommitFrameRef.current !== null) {
        window.cancelAnimationFrame(visualCommitFrameRef.current)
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

  const minimapLayout = computeSandboxMinimapLayout(
    minimap,
    currentOffset,
    minimapViewportWidth,
    minimapTileWidth,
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

  const enableMinimapTooltips = () => {
    setMinimapTooltipsDisabled((currentValue) =>
      currentValue ? false : currentValue,
    )
  }

  const handleMinimapPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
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
      <h1 id="sandbox-gallery-heading" className="sr-only">
        Sandbox gallery
      </h1>
      <section
        aria-labelledby="sandbox-gallery-heading"
        className="flex min-h-0 flex-1 flex-col"
      >
        <SandboxRail viewportRef={viewportRef} trackRef={trackRef}>
          {items.map((sandbox) => (
            <SandboxItem
              key={sandbox.id}
              sandbox={sandbox}
              activeIndex={activeIndex}
              totalCount={items.length}
            />
          ))}
          <li
            aria-hidden="true"
            className="pointer-events-none h-full shrink-0 basis-[var(--slide-size)] opacity-0"
          />
        </SandboxRail>
      </section>

      <SandboxMinimap
        viewportRef={minimapViewportRef}
        minimap={minimap}
        layout={minimapLayout}
        activeIndex={activeIndex}
        tooltipsDisabled={minimapTooltipsDisabled}
        onResumeTooltips={enableMinimapTooltips}
        onSegmentPointerDown={handleMinimapPointerDown}
        onSelectIndex={snapToIndex}
      />
    </main>
  )
}
