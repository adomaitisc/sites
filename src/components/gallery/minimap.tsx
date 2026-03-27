import type { PointerEvent, RefObject } from 'react'
import { memo } from 'react'

import { TooltipProvider } from '#/components/ui/tooltip'

import { Mini, MiniAdd } from './mini'
import type { MinimapState, MinimapStaticLayout } from './types'

function addSegmentLayout(slides: MinimapState['slides']): {
  left: number
  width: number
} {
  if (slides.length === 0) {
    return { left: 0, width: 100 }
  }

  const last = slides[slides.length - 1]
  const left = last.left + last.width
  const avgWidth =
    slides.reduce((acc, s) => acc + s.width, 0) / slides.length
  const room = Math.max(0, 100 - left)
  const width = Math.min(avgWidth, room)

  return { left, width }
}

export type MinimapProps = {
  viewportRef: RefObject<HTMLDivElement | null>
  trackMotionRef: RefObject<HTMLDivElement | null>
  minimap: MinimapState
  staticLayout: MinimapStaticLayout
  activeIndex: number
  tooltipsDisabled: boolean
  onResumeTooltips: () => void
  onSegmentPointerDown: (event: PointerEvent<HTMLButtonElement>) => void
  onSelectIndex: (index: number) => void
  onAddSlide?: () => void
}

function MinimapImpl({
  viewportRef,
  trackMotionRef,
  minimap,
  staticLayout,
  activeIndex,
  tooltipsDisabled,
  onResumeTooltips,
  onSegmentPointerDown,
  onSelectIndex,
  onAddSlide,
}: MinimapProps) {
  const {
    segmentHeightPx,
    trackWidthPx,
    thumbOverlayLeftPx,
    thumbOverlayWidthPx,
  } = staticLayout

  const addLayout = onAddSlide ? addSegmentLayout(minimap.slides) : null

  return (
    <nav
      aria-labelledby="gallery-minimap-heading"
      className="relative left-1/2 shrink-0 w-screen -translate-x-1/2 pt-4"
      onPointerEnter={onResumeTooltips}
      onPointerMove={onResumeTooltips}
    >
      <h2 id="gallery-minimap-heading" className="sr-only">
        Minimap
      </h2>
      <div ref={viewportRef} className="relative overflow-hidden">
        <div
          ref={trackMotionRef}
          className="relative shrink-0"
          style={{
            width: trackWidthPx,
            height: segmentHeightPx,
          }}
        >
          <TooltipProvider delay={0}>
            {minimap.slides.map((slide, index) => (
              <Mini
                key={slide.id}
                slide={slide}
                index={index}
                isActive={index === activeIndex}
                tooltipsDisabled={tooltipsDisabled}
                onSegmentPointerDown={onSegmentPointerDown}
                onSelectIndex={onSelectIndex}
              />
            ))}
            {onAddSlide && addLayout ? (
              <MiniAdd
                left={addLayout.left}
                width={addLayout.width}
                tooltipsDisabled={tooltipsDisabled}
                onSegmentPointerDown={onSegmentPointerDown}
                onAddSlide={onAddSlide}
              />
            ) : null}
          </TooltipProvider>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 border border-blue-500 bg-blue-500/5"
          style={{
            left: `${thumbOverlayLeftPx}px`,
            width: `${thumbOverlayWidthPx}px`,
          }}
        />
      </div>
    </nav>
  )
}

export const Minimap = memo(MinimapImpl)
