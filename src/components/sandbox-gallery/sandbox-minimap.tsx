import type { PointerEvent, RefObject } from 'react'

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '#/components/ui/tooltip'

import type { MinimapState, SandboxMinimapLayout } from './types'

export type SandboxMinimapProps = {
  viewportRef: RefObject<HTMLDivElement | null>
  minimap: MinimapState
  layout: SandboxMinimapLayout
  activeIndex: number
  tooltipsDisabled: boolean
  onResumeTooltips: () => void
  onSegmentPointerDown: (event: PointerEvent<HTMLButtonElement>) => void
  onSelectIndex: (index: number) => void
}

export function SandboxMinimap({
  viewportRef,
  minimap,
  layout,
  activeIndex,
  tooltipsDisabled,
  onResumeTooltips,
  onSegmentPointerDown,
  onSelectIndex,
}: SandboxMinimapProps) {
  const {
    segmentHeightPx,
    trackWidthPx,
    trackOffsetPx,
    thumbOverlayLeftPx,
    thumbOverlayWidthPx,
  } = layout

  return (
    <nav
      aria-labelledby="sandbox-minimap-heading"
      className="relative left-1/2 shrink-0 w-screen -translate-x-1/2 pt-4"
      onPointerEnter={onResumeTooltips}
      onPointerMove={onResumeTooltips}
    >
      <h2 id="sandbox-minimap-heading" className="sr-only">
        Minimap
      </h2>
      <div ref={viewportRef} className="relative overflow-hidden">
        <div
          className="relative"
          style={{
            height: `${segmentHeightPx}px`,
            width: `${trackWidthPx}px`,
            transform: `translateX(${trackOffsetPx}px)`,
          }}
        >
          <TooltipProvider delay={0}>
            {minimap.slides.map((slide, index) => (
              <Tooltip key={slide.id} disabled={tooltipsDisabled}>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      className={`absolute top-0 cursor-pointer border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
                        tooltipsDisabled ? '' : 'hover:border-neutral-500 '
                      }${
                        index === activeIndex
                          ? 'border-blue-500 bg-blue-200'
                          : 'border-neutral-300 bg-neutral-100'
                      }`}
                      style={{
                        left: `${slide.left}%`,
                        width: `${slide.width}%`,
                        height: `${segmentHeightPx}px`,
                      }}
                    />
                  }
                  onPointerDown={onSegmentPointerDown}
                  onClick={() => onSelectIndex(index)}
                  aria-label={`Go to ${slide.label}`}
                  aria-pressed={index === activeIndex}
                  delay={80}
                  disabled={tooltipsDisabled}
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
            left: `${thumbOverlayLeftPx}px`,
            width: `${thumbOverlayWidthPx}px`,
          }}
        />
      </div>
    </nav>
  )
}
