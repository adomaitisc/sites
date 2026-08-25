import { SlideBody, SlideEyebrow, SlideLayout, SlideTitle } from './layout'
import { Logo } from './logo'

const CONTRACTS = ['Mandi', 'Guarulhos', 'Francisco Morato']

export function Cover() {
  return (
    <SlideLayout bg="navy" fg="paper" align="center" watermark={false}>
      <Logo tone="brand" className="h-16 w-auto shrink-0" />
      <SlideEyebrow>DASCO · Contratos SABESP</SlideEyebrow>
      <SlideTitle>DASCO Qualidade em Campo</SlideTitle>
      <SlideBody>
        Digitalização dos controles da qualidade — Contratos SABESP
      </SlideBody>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        {CONTRACTS.map((name) => (
          <span
            key={name}
            className="rounded-full border border-current px-4 py-1.5 text-sm font-medium"
          >
            {name}
          </span>
        ))}
      </div>
    </SlideLayout>
  )
}
