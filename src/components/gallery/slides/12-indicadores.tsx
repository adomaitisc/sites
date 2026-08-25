import { SlideCard, SlideGrid } from './blocks'
import { SlideEyebrow, SlideHeading, SlideLayout } from './layout'

const GROUPS: Array<{ heading: string; items: ReadonlyArray<string> }> = [
  {
    heading: 'Execução',
    items: [
      'Cards planejados',
      'Cards liberados',
      'Cards iniciados',
      'Cards concluídos',
      'Percentual concluído no prazo',
      'Tempo médio de execução',
      'Serviços por tipo e por encarregado',
    ],
  },
  {
    heading: 'Qualidade',
    items: [
      'Percentual de inspeções conformes',
      'Não conformidades por serviço',
      'Não conformidades por requisito',
      'Reincidência',
      'Prazo médio para tratamento',
      'Planos de ação vencidos',
      'Percentual de eficácia',
    ],
  },
  {
    heading: 'Treinamento',
    items: [
      'Treinamentos realizados',
      'Pessoas treinadas',
      'Horas de treinamento',
      'Cobertura por PES',
      'Treinamentos por instrutor',
      'Colaboradores pendentes',
    ],
  },
  {
    heading: 'Materiais e ensaios',
    items: [
      'Materiais recebidos',
      'Materiais aprovados e rejeitados',
      'Não conformidades por fornecedor',
      'Ensaios realizados',
      'Ensaios aprovados',
      'Ensaios pendentes de validação',
    ],
  },
]

export function Indicadores() {
  return (
    <SlideLayout bg="paper" fg="ink" align="left" density="compact">
      <SlideEyebrow>9 · Indicadores de desempenho</SlideEyebrow>
      <SlideHeading>Indicadores por contrato e consolidados</SlideHeading>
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
