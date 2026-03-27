import type { ReactNode, RefObject } from 'react'

type SandboxRailProps = {
  viewportRef: RefObject<HTMLDivElement | null>
  trackRef: RefObject<HTMLOListElement | null>
  children: ReactNode
}

export function SandboxRail({
  viewportRef,
  trackRef,
  children,
}: SandboxRailProps) {
  return (
    <div ref={viewportRef} className="min-h-0 flex-1 overflow-hidden">
      <ol
        ref={trackRef}
        className="m-0 flex h-full w-full list-none items-stretch gap-[var(--slide-gap)] p-0 pb-1 will-change-transform"
        style={{
          paddingInline:
            'max(var(--viewport-inset), calc((100% - var(--slide-size)) / 2))',
        }}
      >
        {children}
      </ol>
    </div>
  )
}
