import type { SandboxItem } from './types'

type SandboxItemProps = {
  sandbox: SandboxItem
  activeIndex: number
  totalCount: number
}

export function SandboxItem({ sandbox, activeIndex, totalCount }: SandboxItemProps) {
  return (
    <li
      id={`sandbox-item-${sandbox.id}`}
      data-sandbox="true"
      className="grid h-full shrink-0 basis-[var(--slide-size)] grid-rows-[auto_minmax(0,1fr)]"
      aria-current={sandbox.index === activeIndex ? 'true' : undefined}
    >
      <header className="mb-2 flex shrink-0 items-center justify-between text-[0.65rem] uppercase tracking-wide text-neutral-500">
        <span>{sandbox.label}</span>
        <span>
          {sandbox.index + 1}/{totalCount}
        </span>
      </header>
      <div className="min-h-0 aspect-4/3 h-full border border-neutral-300 bg-neutral-100" />
    </li>
  )
}
