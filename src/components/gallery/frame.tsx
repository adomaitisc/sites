import { memo } from 'react'

import type { GallerySlide } from './types'

type FrameProps = {
  items: ReadonlyArray<GallerySlide>
  activeIndex: number
}

type SlideFrameProps = {
  slide: GallerySlide
  isActive: boolean
}

const SlideFrame = memo(function SlideFrame({
  slide,
  isActive,
}: SlideFrameProps) {
  return (
    <li
      id={`gallery-slide-${slide.id}`}
      data-gallery-slide="true"
      className="flex h-full w-screen shrink-0 snap-center basis-(--slide-size) items-center justify-center [content-visibility:auto] [contain-intrinsic-size:80vw_60dvh] print:block print:h-[7.5in] print:w-[13.333in] print:basis-auto print:break-inside-avoid print:break-after-page print:[content-visibility:visible]"
      aria-current={isActive ? 'true' : undefined}
    >
      <div className="aspect-video max-h-full w-[min(85%,calc(85cqh*16/9))] overflow-hidden border border-[#444] print:aspect-auto print:h-full print:w-full print:max-h-none print:border-0">
        <slide.Component />
      </div>
    </li>
  )
})

export const Frame = memo(function Frame({ items, activeIndex }: FrameProps) {
  return (
    <>
      {items.map((slide) => (
        <SlideFrame
          key={slide.id}
          slide={slide}
          isActive={slide.index === activeIndex}
        />
      ))}
    </>
  )
})
