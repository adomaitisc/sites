import type { ReactNode, RefObject } from 'react'
import { memo } from 'react'

export type RailProps = {
  viewportRef: RefObject<HTMLDivElement | null>
  trackRef: RefObject<HTMLOListElement | null>
  children: ReactNode
}

function RailImpl({ viewportRef, trackRef, children }: RailProps) {
  return (
    <div
      ref={viewportRef}
      className="min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [container-type:size] [scrollbar-width:none] [-ms-overflow-style:none] [--slide-size:calc(100cqi-2*var(--viewport-inset))] [&::-webkit-scrollbar]:hidden print:contents"
    >
      <ol
        ref={trackRef}
        className="m-0 flex h-full w-max min-w-full list-none items-stretch gap-(--slide-gap) p-0 pb-1 px-[max(var(--viewport-inset),calc((100cqi-var(--slide-size))/2))] print:block print:h-auto print:w-auto print:gap-0 print:p-0"
      >
        {children}
      </ol>
    </div>
  )
}

export const Rail = memo(RailImpl)
