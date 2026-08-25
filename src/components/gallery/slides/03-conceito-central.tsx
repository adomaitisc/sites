import { SlideList } from './blocks'
import { SlideEyebrow, SlideHeading, SlideLayout } from './layout'

const CHAIN_ITEMS = [
  'Projeto executivo',
  'Trecho liberado',
  'Serviço previsto',
  'Equipe responsável',
  'Procedimento aplicável',
  'Evidências produzidas',
  'Inspeções e ensaios',
  'Resultado final',
]

export function ConceitoCentral() {
  return (
    <SlideLayout bg="navy" fg="paper" align="center" density="compact">
      <SlideEyebrow>1 · Conceito central</SlideEyebrow>
      <div className="flex flex-col gap-1">
        <SlideHeading>O serviço nasce no Planejamento.</SlideHeading>
        <SlideHeading>A evidência nasce no campo.</SlideHeading>
        <SlideHeading>A Qualidade valida.</SlideHeading>
        <SlideHeading>O sistema consolida e comprova.</SlideHeading>
      </div>
      <p className="max-w-2xl text-balance text-sm opacity-80 sm:text-base">
        O card deve obrigatoriamente sair do Planejamento porque representa um
        serviço executado pela DASCO. Sem esse ponto de partida, os registros
        ficam isolados e não há relação segura entre:
      </p>
      <div className="max-w-xl">
        <SlideList columns={2} items={CHAIN_ITEMS} />
      </div>
    </SlideLayout>
  )
}
