import { SlideCard, SlideGrid } from './blocks'
import { SlideEyebrow, SlideHeading, SlideLayout } from './layout'

const TABS: Array<{ name: string; fields: string }> = [
  {
    name: 'Execução de serviços',
    fields:
      'Contrato, data, serviço, trecho, encarregado, status, conformidade',
  },
  {
    name: 'Treinamentos',
    fields: 'Data, assunto, serviço, instrutor, colaborador, contrato',
  },
  {
    name: 'Ensaios',
    fields: 'Data, tipo, trecho, material, resultado, status de validação',
  },
  {
    name: 'Materiais',
    fields: 'Data, material, fornecedor, NF, contrato, resultado da inspeção',
  },
  {
    name: 'Auditorias',
    fields: 'Data, auditor, tipo de card, resultado, contrato',
  },
  {
    name: 'Planos de ação',
    fields:
      'Não conformidade, responsável, prazo, criticidade, status, eficácia',
  },
]

export function DistribuicaoAbas() {
  return (
    <SlideLayout bg="paper" fg="ink" align="left" density="compact">
      <SlideEyebrow>8 · Distribuição automática das informações</SlideEyebrow>
      <SlideHeading>
        Cada registro de campo alimenta automaticamente as abas do sistema
      </SlideHeading>
      <SlideGrid columns={3}>
        {TABS.map((tab) => (
          <SlideCard key={tab.name} heading={tab.name}>
            <p className="text-sm opacity-80">{tab.fields}</p>
          </SlideCard>
        ))}
      </SlideGrid>
    </SlideLayout>
  )
}
