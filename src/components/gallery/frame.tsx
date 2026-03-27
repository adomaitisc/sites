import { memo } from 'react'

import { FrameContent } from './frame-content'
import type { GallerySlide } from './types'

type FrameProps = {
  items: ReadonlyArray<GallerySlide>
  activeIndex: number
}

type SlideFrameProps = {
  slide: GallerySlide
  isActive: boolean
  totalCount: number
}

const SlideFrame = memo(function SlideFrame({
  slide,
  isActive,
  totalCount,
}: SlideFrameProps) {
  return (
    <li
      id={`gallery-slide-${slide.id}`}
      data-gallery-slide="true"
      data-slide-index={slide.index}
      className="grid h-full w-screen shrink-0 basis-(--slide-size) grid-rows-[auto_minmax(0,1fr)]"
      aria-current={isActive ? 'true' : undefined}
    >
      <header className="mb-2 flex shrink-0 select-none items-center justify-between gap-2">
        <span className="min-w-0 max-w-[min(100%,20rem)] truncate text-[0.65rem] uppercase tracking-wide text-neutral-500">
          {slide.label}
        </span>
        <span className="shrink-0 text-[0.65rem] tabular-nums uppercase tracking-wide text-neutral-500">
          {slide.index + 1}/{totalCount}
        </span>
      </header>
      <div className="min-h-0 h-full overflow-hidden w-full min-w-0 border border-neutral-300 bg-white">
        <FrameContent registryTitle={slide.label} seed={slide.index} />
      </div>
    </li>
  )
})

/**
 * Memoized rail slide list. Camera / minimap churn does not rerender rows unless
 * `items` or `activeIndex` changes; each `SlideFrame` only updates when
 * `isActive` toggles.
 */
export const Frame = memo(function Frame({ items, activeIndex }: FrameProps) {
  const totalCount = items.length

  return (
    <>
      {items.map((slide) => (
        <SlideFrame
          key={slide.id}
          slide={slide}
          isActive={slide.index === activeIndex}
          totalCount={totalCount}
        />
      ))}
      <li
        aria-hidden="true"
        className="pointer-events-none h-full w-screen shrink-0 basis-(--slide-size) list-none p-0"
      />
    </>
  )
})
