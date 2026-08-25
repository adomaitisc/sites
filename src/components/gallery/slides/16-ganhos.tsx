import { SlideCard, SlideGrid } from './blocks'
import { SlideEyebrow, SlideHeading, SlideLayout } from './layout'

const GROUPS: Array<{ heading: string; items: ReadonlyArray<string> }> = [
  {
    heading: 'Operacionais',
    items: [
      'Aplicação simples para o campo',
      'Redução de formulários dispersos',
      'Menos retrabalho',
      'Registro no momento da execução',
      'Consulta rápida ao procedimento',
    ],
  },
  {
    heading: 'Qualidade',
    items: [
      'Evidência objetiva',
      'Rastreabilidade completa',
      'Padronização das inspeções',
      'Controle das revisões dos PES',
      'Tratamento estruturado das NCs',
      'Histórico confiável',
    ],
  },
  {
    heading: 'Gestão',
    items: [
      'Visão dos três contratos',
      'Indicadores atualizados',
      'Identificação de tendências',
      'Comparação entre contratos e equipes',
      'Relatório mensal a partir de dados reais',
    ],
  },
  {
    heading: 'Contratual',
    items: [
      'Maior capacidade de comprovação',
      'Organização das evidências',
      'Transparência',
      'Facilidade de auditoria',
      'Apoio às exigências SABESP',
    ],
  },
]

export function Ganhos() {
  return (
    <SlideLayout bg="paper" fg="ink" align="left" density="compact">
      <SlideEyebrow>13 · Ganhos esperados</SlideEyebrow>
      <SlideHeading>O que muda para cada frente</SlideHeading>
      <SlideGrid columns={4}>
        {GROUPS.map((group) => (
          <SlideCard key={group.heading} heading={group.heading}>
            <ul className="list-disc space-y-0.5 pl-4 text-xs opacity-80 sm:text-sm">
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </SlideCard>
        ))}
      </SlideGrid>
    </SlideLayout>
  )
}
