import type { ComponentType, PointerEvent } from 'react'
import { memo, useCallback } from 'react'

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '#/components/ui/tooltip'

import type { MeasuredMinimapSlide } from './types'
import { SLIDE_CANVAS_WIDTH, SLIDE_CANVAS_HEIGHT } from './utils'

type SlidePreviewProps = {
  Component: ComponentType
  widthPx: number
  heightPx: number
}

function SlidePreview({ Component, widthPx, heightPx }: SlidePreviewProps) {
  if (widthPx <= 0 || heightPx <= 0) {
    return null
  }

  const scale = Math.min(
    widthPx / SLIDE_CANVAS_WIDTH,
    heightPx / SLIDE_CANVAS_HEIGHT,
  )
  const offsetX = (widthPx - SLIDE_CANVAS_WIDTH * scale) / 2
  const offsetY = (heightPx - SLIDE_CANVAS_HEIGHT * scale) / 2

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 origin-top-left"
      style={{
        width: SLIDE_CANVAS_WIDTH,
        height: SLIDE_CANVAS_HEIGHT,
        // `transform` (not `zoom`) here: at this extreme a downscale (thumbnails are a few
        // percent of native size) laying out hairline borders directly aliases into a moire
        // pattern, and unlike the main rail these tiles never re-scale during scroll — only the
        // ancestor track's translate changes — so there's no per-frame repaint cost to save.
        transform: `translate(${offsetX}px, ${offsetY}px) scale(${scale})`,
      }}
    >
      <Component />
    </div>
  )
}

export type MiniProps = {
  slide: MeasuredMinimapSlide
  index: number
  isActive: boolean
  tooltipsDisabled: boolean
  widthPx: number
  heightPx: number
  onSegmentPointerDown: (event: PointerEvent<HTMLButtonElement>) => void
  onSelectIndex: (index: number) => void
}

function MiniImpl({
  slide,
  index,
  isActive,
  tooltipsDisabled,
  widthPx,
  heightPx,
  onSegmentPointerDown,
  onSelectIndex,
}: MiniProps) {
  const handleClick = useCallback(() => {
    onSelectIndex(index)
  }, [index, onSelectIndex])

  return (
    <Tooltip disabled={tooltipsDisabled}>
      <TooltipTrigger
        render={
          <button
            type="button"
            className={`absolute top-0 z-0 box-border flex h-full min-w-0 cursor-pointer items-center justify-center overflow-hidden border px-0.5 transition-colors focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-black ${
              tooltipsDisabled ? '' : 'hover:border-neutral-500 '
            }${
              isActive
                ? 'border-blue-500 bg-blue-200'
                : 'border-[#444] bg-neutral-100'
            }`}
            style={{
              left: `${slide.left}%`,
              width: `${slide.width}%`,
            }}
          >
            <SlidePreview
              Component={slide.Component}
              widthPx={widthPx}
              heightPx={heightPx}
            />
          </button>
        }
        onPointerDown={onSegmentPointerDown}
        onClick={handleClick}
        aria-label={`Go to slide ${index + 1}: ${slide.title}`}
        aria-pressed={isActive}
        delay={80}
        disabled={tooltipsDisabled}
      />
      <TooltipContent className="max-w-xs break-all">
        {slide.title}
      </TooltipContent>
    </Tooltip>
  )
}

export const Mini = memo(MiniImpl)
