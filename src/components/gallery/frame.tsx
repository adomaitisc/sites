import { memo, useLayoutEffect, useRef, useState } from 'react'

import type { GallerySlide } from './types'
import { SLIDE_CANVAS_WIDTH, SLIDE_CANVAS_HEIGHT } from './utils'

type FrameProps = {
  items: ReadonlyArray<GallerySlide>
  activeIndex: number
}

type SlideFrameProps = {
  slide: GallerySlide
  isActive: boolean
}

function useSlideScale() {
  const boxRef = useRef<HTMLDivElement | null>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const box = boxRef.current

    if (!box) {
      return
    }

    const applyScale = () => {
      setScale(box.clientWidth / SLIDE_CANVAS_WIDTH)
    }

    applyScale()

    const observer = new ResizeObserver(applyScale)
    observer.observe(box)

    return () => observer.disconnect()
  }, [])

  return { boxRef, scale }
}

const SlideFrame = memo(function SlideFrame({
  slide,
  isActive,
}: SlideFrameProps) {
  const { boxRef, scale } = useSlideScale()

  return (
    <li
      id={`gallery-slide-${slide.id}`}
      data-gallery-slide="true"
      className="flex h-full w-screen shrink-0 snap-center basis-(--slide-size) items-center justify-center [content-visibility:auto] [contain-intrinsic-size:80vw_60dvh] print:block print:h-[7.5in] print:w-[13.333in] print:basis-auto print:break-inside-avoid print:break-after-page print:[content-visibility:visible]"
      aria-current={isActive ? 'true' : undefined}
    >
      <div
        ref={boxRef}
        className="relative aspect-video max-h-full w-[min(85%,calc(85cqh*16/9))] overflow-hidden border border-[#444] print:aspect-auto print:h-full print:w-full print:max-h-none print:border-0"
      >
        <div
          className="slide-canvas absolute top-0 left-0"
          style={{
            width: SLIDE_CANVAS_WIDTH,
            height: SLIDE_CANVAS_HEIGHT,
            // `transform`, not `zoom`: zoom's dynamic reflow behavior is unreliable on iOS
            // Safari inside this container-query/content-visibility setup (slides rendered
            // unscaled there), whereas transform is a plain compositor operation everywhere.
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          <slide.Component />
        </div>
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
