import { SlideFlowChain, SlideParagraph } from './blocks'
import { SlideEyebrow, SlideHeading, SlideLayout } from './layout'

const CHAIN = [
  'Planejamento',
  'Execução em campo',
  'Inspeções e ensaios',
  'Auditoria da Qualidade',
  'Não conformidades',
  'Planos de ação',
  'Indicadores',
  'Relatório mensal',
]

const CONTRACTS = ['Mandi', 'Guarulhos', 'Francisco Morato']

export function Objetivo() {
  return (
    <SlideLayout bg="paper" fg="ink" align="left" density="compact">
      <SlideEyebrow>Objetivo da apresentação</SlideEyebrow>
      <SlideHeading>
        Uma aplicação integrada para planejar, executar, registrar, auditar e
        comprovar os serviços realizados pela DASCO
      </SlideHeading>
      <SlideParagraph>
        A solução transforma cada serviço planejado em um fluxo rastreável,
        conectando:
      </SlideParagraph>
      <SlideFlowChain steps={CHAIN} />
      <div className="flex w-full flex-wrap items-center gap-3 pt-2 text-sm">
        <span className="font-semibold opacity-70">
          Implantação inicial nos contratos:
        </span>
        {CONTRACTS.map((name) => (
          <span
            key={name}
            className="rounded-full border border-current/40 px-3 py-1 font-medium"
          >
            {name}
          </span>
        ))}
      </div>
    </SlideLayout>
  )
}
