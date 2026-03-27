import type { PointerEvent } from 'react'
import { memo, useCallback } from 'react'

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '#/components/ui/tooltip'

import { Plus } from 'lucide-react'

import type { MeasuredMinimapSlide } from './types'

/** Up to two glyphs from the slide label (e.g. "Amber Atlas" → "AA"). */
function initialsFromLabel(label: string): string {
  const parts = label.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) {
    return '?'
  }
  if (parts.length === 1) {
    const w = parts[0] ?? ''
    const letters = w.replace(/[^a-zA-Z0-9]/g, '')
    const pair = letters.slice(0, 2)
    return (pair || '?').toUpperCase()
  }
  const a = parts[0]?.match(/[a-zA-Z0-9]/)?.[0] ?? ''
  const b = parts[1]?.match(/[a-zA-Z0-9]/)?.[0] ?? ''
  return `${a}${b}`.toUpperCase() || '?'
}

export type MiniProps = {
  slide: MeasuredMinimapSlide
  index: number
  isActive: boolean
  tooltipsDisabled: boolean
  onSegmentPointerDown: (event: PointerEvent<HTMLButtonElement>) => void
  onSelectIndex: (index: number) => void
}

function MiniImpl({
  slide,
  index,
  isActive,
  tooltipsDisabled,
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
            className={`absolute top-0 box-border flex h-full min-w-0 cursor-pointer items-center justify-center overflow-hidden border px-0.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
              tooltipsDisabled ? '' : 'hover:border-neutral-500 '
            }${
              isActive
                ? 'border-blue-500 bg-blue-200'
                : 'border-neutral-300 bg-neutral-100'
            }`}
            style={{
              left: `${slide.left}%`,
              width: `${slide.width}%`,
            }}
          >
            <span
              aria-hidden
              className={`pointer-events-none select-none font-mono font-semibold leading-none tracking-tight text-xs ${
                isActive ? 'text-blue-950' : 'text-neutral-700'
              }`}
            >
              {initialsFromLabel(slide.label)}
            </span>
          </button>
        }
        onPointerDown={onSegmentPointerDown}
        onClick={handleClick}
        aria-label={`Go to ${slide.label}`}
        aria-pressed={isActive}
        delay={80}
        disabled={tooltipsDisabled}
      />
      <TooltipContent>{slide.label}</TooltipContent>
    </Tooltip>
  )
}

export const Mini = memo(MiniImpl)

export type MiniAddProps = {
  left: number
  width: number
  tooltipsDisabled: boolean
  onSegmentPointerDown: (event: PointerEvent<HTMLButtonElement>) => void
  onAddSlide: () => void
}

function MiniAddImpl({
  left,
  tooltipsDisabled,
  onSegmentPointerDown,
  onAddSlide,
}: MiniAddProps) {
  const handleClick = useCallback(() => {
    onAddSlide()
  }, [onAddSlide])

  return (
    <Tooltip disabled={tooltipsDisabled}>
      <TooltipTrigger
        render={
          <button
            type="button"
            className={`absolute ml-0.5 top-0 box-border flex h-full aspect-square min-w-0 cursor-pointer items-center justify-center border border-neutral-300 bg-neutral-100 text-neutral-600 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
              tooltipsDisabled ? '' : 'hover:border-neutral-500 '
            }`}
            style={{
              left: `${left}%`,
            }}
          >
            <Plus className="size-3 shrink-0 stroke-[2.25]" aria-hidden />
          </button>
        }
        onPointerDown={onSegmentPointerDown}
        onClick={handleClick}
        aria-label="Add slide"
        delay={80}
        disabled={tooltipsDisabled}
      />
      <TooltipContent>Add slide</TooltipContent>
    </Tooltip>
  )
}

export const MiniAdd = memo(MiniAddImpl)
