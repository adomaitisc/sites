import type { PointerEvent, ReactNode, RefObject } from 'react'
import { memo } from 'react'

export type RailProps = {
  viewportRef: RefObject<HTMLDivElement | null>
  cameraRef: RefObject<HTMLDivElement | null>
  trackRef: RefObject<HTMLOListElement | null>
  children: ReactNode
  onViewportPointerDown?: (event: PointerEvent<HTMLDivElement>) => void
  onViewportPointerMove?: (event: PointerEvent<HTMLDivElement>) => void
  onViewportPointerUp?: (event: PointerEvent<HTMLDivElement>) => void
  onViewportPointerCancel?: (event: PointerEvent<HTMLDivElement>) => void
}

function RailImpl({
  viewportRef,
  cameraRef,
  trackRef,
  children,
  onViewportPointerDown,
  onViewportPointerMove,
  onViewportPointerUp,
  onViewportPointerCancel,
}: RailProps) {
  return (
    <div
      ref={viewportRef}
      className="@container min-h-0 flex-1 overflow-hidden [--slide-size:calc(100cqi-2*var(--viewport-inset))]"
      onPointerDown={onViewportPointerDown}
      onPointerMove={onViewportPointerMove}
      onPointerUp={onViewportPointerUp}
      onPointerCancel={onViewportPointerCancel}
    >
      <div
        ref={cameraRef}
        className="origin-top-left flex h-full w-full will-change-transform"
      >
        <ol
          ref={trackRef}
          className="m-0 flex h-full w-full list-none items-stretch gap-(--slide-gap) p-0 pb-1 px-[max(var(--viewport-inset),calc((100cqi-var(--slide-size))/2))]"
        >
          {children}
        </ol>
      </div>
    </div>
  )
}

export const Rail = memo(RailImpl)
