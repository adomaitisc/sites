import { memo, useMemo } from 'react'

const COLUMNS = [
  'Structures',
  'Masonry',
  'Slab',
  'Pavement',
  'Stairs',
  'Elevator',
  'Shaft',
  'Coating',
  'Plumbing',
] as const

const SITE_PREFIXES = [
  'YARD',
  'DEPOT',
  'BLOCK',
  'PIER',
  'LOT',
  'ZONE',
  'UNIT',
  'PAD',
  'DECK',
] as const

const SITE_SUFFIXES = [
  'NORTH',
  'SOUTH',
  'EAST',
  'WEST',
  'ALPHA',
  'BRAVO',
  'MAIN',
  'AUX',
  'RIVER',
  'RAIL',
] as const

const PHASES = ['PH-1', 'PH-2', 'PH-3A', 'PH-3B', 'MOB', 'T/O', 'RFS'] as const

/** Deterministic PRNG for mock data (per-slide variation). */
function mulberry32(seed: number) {
  return function next() {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function unit(seed: number, r: number, c: number): number {
  const s = Math.imul(seed + 1, 0x9e3779b1) ^ Math.imul(r + 3, 0x85ebca6b) ^ Math.imul(c + 7, 0xc2b2ae35)
  return mulberry32(s >>> 0)()
}

function pickStatus(u: number, columnIndex: number): string {
  const bias = columnIndex * 0.04
  const t = (u + bias) % 1
  if (t < 0.38) return '[OK]'
  if (t < 0.52) return '[ACTV]'
  if (t < 0.64) return '[PEND]'
  if (t < 0.74) return '[REVW]'
  if (t < 0.84) return '[HOLD]'
  return '[VOID]'
}

function formatCell(seed: number, rowIndex: number, columnIndex: number): string {
  const u = unit(seed, rowIndex, columnIndex)
  const col = COLUMNS[columnIndex]

  if (u < 0.06) return '—'
  if (u < 0.09) return 'TBD'
  if (u < 0.11) return 'N/C'
  if (u < 0.135) {
    const n = Math.floor(unit(seed, rowIndex, columnIndex + 99) * 9000) + 1000
    return `REQ-${n}`
  }

  const progressCols = new Set(['Slab', 'Coating', 'Masonry'])
  if (progressCols.has(col) && u < 0.28) {
    const pct = Math.floor(unit(seed, rowIndex + 1, columnIndex) * 101)
    return `${String(pct).padStart(3, '0')}%`
  }

  if ((col === 'Elevator' || col === 'Shaft') && u < 0.22) {
    const lift = Math.floor(unit(seed, rowIndex + 2, columnIndex) * 8) + 1
    return `L-${lift} PKG`
  }

  if (col === 'Stairs' && u < 0.2) {
    const flights = Math.floor(unit(seed, rowIndex + 3, columnIndex) * 14) + 1
    return `${flights} FL`
  }

  return pickStatus(u, columnIndex)
}

type TableRow = {
  id: string
  name: string
  cells: Array<string>
}

function buildRows(seed: number): Array<TableRow> {
  const rnd = mulberry32((seed + 1) * 2654435761)
  const rowCount = 6 + Math.floor(rnd() * 9)
  const rows: Array<TableRow> = []

  for (let r = 0; r < rowCount; r++) {
    const lotYear = 2023 + Math.floor(rnd() * 5)
    const lotSeq = Math.floor(rnd() * 900) + 100
    const sub = String(Math.floor(rnd() * 96) + 1).padStart(2, '0')
    const id = `CS-${lotYear}-${lotSeq}-${sub}`

    const p1 = SITE_PREFIXES[Math.floor(rnd() * SITE_PREFIXES.length)]
    const p2 = SITE_SUFFIXES[Math.floor(rnd() * SITE_SUFFIXES.length)]
    const phase = PHASES[Math.floor(rnd() * PHASES.length)]
    const templates = rnd()
    const name =
      templates < 0.34
        ? `CONSTRUCTION SITE / ${p1} ${p2} · ${phase}`
        : templates < 0.62
          ? `SITE · ${p1}-${p2} (${phase}) · EXCAVATION PACKAGE`
          : `WORKS — ${p2} ${p1} — ${phase} — MOCK`

    rows.push({
      id,
      name,
      cells: COLUMNS.map((_, c) => formatCell(seed, r, c)),
    })
  }

  return rows
}

function StructuresHeaderLabel() {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-block text-neutral-700" aria-hidden>
        <svg
          width="12"
          height="12"
          viewBox="0 0 11 11"
          fill="none"
          className="shrink-0"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="0.5" y="3.5" width="4" height="3" stroke="currentColor" strokeWidth="1" />
          <rect x="6.5" y="3.5" width="4" height="3" stroke="currentColor" strokeWidth="1" />
          <rect x="3" y="0.5" width="4" height="2.5" stroke="currentColor" strokeWidth="1" />
          <rect x="3" y="7" width="4" height="3.5" stroke="currentColor" strokeWidth="1" />
        </svg>
      </span>
      Structures
    </span>
  )
}

export type FrameContentProps = {
  registryTitle: string
  seed: number
}

export const FrameContent = memo(function FrameContent({
  registryTitle,
  seed,
}: FrameContentProps) {
  const rows = useMemo(() => buildRows(seed), [seed])

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-auto bg-neutral-50 text-neutral-900">
      <div className="shrink-0 border-b border-neutral-300 bg-white px-3 py-3 sm:px-4 sm:py-3.5">
        <p className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-neutral-500">
          Field registry / mock
        </p>
        <h2 className="mt-1.5 max-w-[95%] font-sans text-lg font-bold uppercase leading-tight tracking-tight text-neutral-950 sm:text-xl md:text-2xl">
          {registryTitle}
        </h2>
        <p className="mt-2 max-w-prose font-mono text-xs uppercase leading-relaxed text-neutral-600">
          Construction site trade grid. Status codes are synthetic; interface is read-only.
        </p>
        <p className="mt-1.5 font-mono text-[0.65rem] uppercase tracking-wide text-neutral-400">
          {rows.length} active rows (synthetic)
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-auto bg-[repeating-linear-gradient(transparent_0_7px,rgba(0,0,0,0.03)_7px_8px)]">
        <table className="w-full border-collapse border-y border-neutral-300 bg-neutral-50/95 font-mono text-[0.7rem] uppercase leading-snug sm:text-xs">
          <thead>
            <tr className="bg-neutral-200 text-neutral-700">
              <th
                scope="col"
                className="sticky left-0 z-10 bg-neutral-200 px-2 py-2 text-left font-semibold text-neutral-900 sm:px-3"
              >
                Site / lot
              </th>
              {COLUMNS.map((col, ci) => (
                <th
                  key={col}
                  scope="col"
                  className="px-1.5 py-2 text-left font-normal sm:px-2"
                >
                  {ci === 0 ? <StructuresHeaderLabel /> : col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr
                key={row.id}
                className={
                  ri % 2 === 0 ? 'bg-white/90' : 'bg-neutral-100/90'
                }
              >
                <th
                  scope="row"
                  className="sticky left-0 z-1 bg-inherit px-2 py-1.5 text-left font-normal text-neutral-900 sm:px-3 sm:py-2"
                >
                  <span className="block text-neutral-600">{row.id}</span>
                  <span className="mt-0.5 block max-w-48 text-[0.65rem] leading-snug text-neutral-800 sm:max-w-none">
                    {row.name}
                  </span>
                </th>
                {row.cells.map((cell, ci) => (
                  <td
                    key={`${row.id}-${COLUMNS[ci]}`}
                    className="px-1.5 py-1.5 tabular-nums text-neutral-900 sm:px-2 sm:py-2"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="shrink-0 border-t border-neutral-300 bg-white px-3 py-2 font-mono text-[0.65rem] uppercase leading-relaxed tracking-wide text-neutral-500 sm:px-4">
        [OK] CLEAR · [PEND] QUEUED · [REVW] REVIEW · [HOLD] STOPPED · [VOID] CANCELLED · [ACTV] LIVE · — N/A ·
        N/C NOT COMMENCED · % TRADE PROGRESS
      </div>
    </div>
  )
})
