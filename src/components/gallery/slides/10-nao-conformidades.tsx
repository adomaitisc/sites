import { SlideCard, SlideColumns, SlideFlowChain, SlideList } from './blocks'
import { SlideEyebrow, SlideHeading, SlideLayout } from './layout'

const NC_FIELDS = [
  'Origem: serviço, material, ensaio ou auditoria',
  'Card relacionado',
  'Requisito',
  'Descrição',
  'Evidência fotográfica',
  'Criticidade',
  'Responsável pelo registro',
  'Data',
]

const PLANO_FIELDS = [
  'Causa identificada',
  'Ação corretiva',
  'Responsável',
  'Prazo',
  'Status',
  'Evidência da execução',
  'Verificação de eficácia',
  'Encerramento pela Qualidade',
]

const CHAIN = [
  'Não conformidade',
  'Análise da causa',
  'Definição da ação',
  'Execução',
  'Evidência',
  'Verificação da eficácia',
  'Encerramento',
]

export function NaoConformidades() {
  return (
    <SlideLayout bg="paper" fg="ink" align="left" density="compact">
      <SlideEyebrow>7 · Não conformidades e planos de ação</SlideEyebrow>
      <SlideHeading>Um registro estruturado para cada desvio</SlideHeading>
      <SlideColumns>
        <SlideCard heading="Não conformidade">
          <SlideList items={NC_FIELDS} />
        </SlideCard>
        <SlideCard heading="Plano de ação">
          <SlideList items={PLANO_FIELDS} />
        </SlideCard>
      </SlideColumns>
      <div className="w-full pt-2">
        <SlideFlowChain steps={CHAIN} />
        <p className="pt-1 text-center text-xs opacity-60">
          Se não eficaz, o plano retorna à análise da causa.
        </p>
      </div>
    </SlideLayout>
  )
}
