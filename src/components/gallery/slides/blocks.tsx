import type { ReactNode } from 'react'

import { SWATCHES } from './palette'
import type { SwatchName } from './palette'

type SlideListProps = {
  items: ReadonlyArray<ReactNode>
  variant?: 'bullet' | 'number'
  columns?: 1 | 2
}

/** Compact list for content-dense slides. Not SlideBody's job — that's for a single short line. */
export function SlideList({
  items,
  variant = 'bullet',
  columns = 1,
}: SlideListProps) {
  const Tag = variant === 'number' ? 'ol' : 'ul'
  const marker = variant === 'number' ? 'list-decimal' : 'list-disc'

  return (
    <Tag
      className={`w-full text-left text-base marker:opacity-40 sm:text-lg ${marker} ${
        columns === 2 ? 'columns-2 gap-x-10' : ''
      } list-outside space-y-1.5 pl-5`}
    >
      {items.map((item, index) => (
        <li key={index} className="break-inside-avoid-column">
          {item}
        </li>
      ))}
    </Tag>
  )
}

type SlideParagraphProps = {
  children: ReactNode
}

/** Full-width body copy for content slides (SlideBody is capped narrow, for centered slides). */
export function SlideParagraph({ children }: SlideParagraphProps) {
  return (
    <p className="max-w-4xl text-balance text-left text-base opacity-80 sm:text-lg">
      {children}
    </p>
  )
}

type SlideFlowChainProps = {
  steps: ReadonlyArray<string>
}

/** A linear step chain, not a real flowchart — branches/loops are called out in prose instead. */
export function SlideFlowChain({ steps }: SlideFlowChainProps) {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-x-1.5 gap-y-3">
      {steps.map((step, index) => (
        <div key={index} className="flex items-center gap-1.5">
          <span className="rounded-md border border-current px-3 py-1.5 text-center text-xs font-medium sm:text-sm">
            {step}
          </span>
          {index < steps.length - 1 ? (
            <span className="text-sm opacity-40 sm:text-base">→</span>
          ) : null}
        </div>
      ))}
    </div>
  )
}

type SlideColumnsProps = {
  children: ReactNode
}

/** Two content blocks side by side; always left-reading regardless of the slide's own alignment. */
export function SlideColumns({ children }: SlideColumnsProps) {
  return (
    <div className="grid w-full grid-cols-2 items-start gap-x-12 gap-y-4 text-left">
      {children}
    </div>
  )
}

type SlideGridProps = {
  columns: 2 | 3 | 4
  children: ReactNode
}

/** Grid of independent content cards (role summaries, gain categories, indicator groups). */
export function SlideGrid({ columns, children }: SlideGridProps) {
  const cols = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' }[columns]

  return (
    <div className={`grid w-full ${cols} gap-x-10 gap-y-6 text-left`}>
      {children}
    </div>
  )
}

type SlideCardProps = {
  heading: ReactNode
  children: ReactNode
}

/** One cell of a SlideGrid: a small heading plus its own content. */
export function SlideCard({ heading, children }: SlideCardProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold tracking-wide uppercase opacity-70">
        {heading}
      </p>
      {children}
    </div>
  )
}

type SlideTableRow = {
  label: string
  value: string
}

type SlideTableProps = {
  headers?: readonly [string, string]
  rows: ReadonlyArray<SlideTableRow>
}

/** Compact two-column table (used for the Tomo II requirement/response matrix). */
export function SlideTable({ headers, rows }: SlideTableProps) {
  return (
    <table className="w-full table-fixed border-collapse text-left text-xs sm:text-sm">
      {headers ? (
        <thead>
          <tr className="border-b border-current/30">
            <th className="w-2/5 pb-1 pr-4 font-semibold opacity-70">
              {headers[0]}
            </th>
            <th className="pb-1 font-semibold opacity-70">{headers[1]}</th>
          </tr>
        </thead>
      ) : null}
      <tbody className="divide-y divide-current/15">
        {rows.map((row) => (
          <tr key={row.label}>
            <td className="py-0.5 pr-4 align-top font-medium">{row.label}</td>
            <td className="py-0.5 align-top opacity-80">{row.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

type SlideTagProps = {
  children: ReactNode
  tone: SwatchName
}

/** Small colored-dot label, e.g. Conforme (green) / Não conforme (red) / Atenção (amber). */
export function SlideTag({ children, tone }: SlideTagProps) {
  return (
    <span className="inline-flex items-center gap-2 text-sm font-medium sm:text-base">
      <span
        aria-hidden="true"
        className="size-2 shrink-0 rounded-full"
        style={{ backgroundColor: SWATCHES[tone] }}
      />
      {children}
    </span>
  )
}
