import { SlideList, SlideParagraph } from './blocks'
import { SlideEyebrow, SlideHeading, SlideLayout } from './layout'

const STRUCTURE = [
  'Identificação do contrato',
  'Resumo executivo',
  'Serviços executados',
  'Registros fotográficos',
  'Treinamentos realizados',
  'Inspeções',
  'Ensaios',
  'Materiais recebidos',
  'Auditorias',
  'Não conformidades',
  'Planos de ação',
  'Indicadores e gráficos',
  'Análise crítica',
  'Conclusão',
]

export function RelatorioMensal() {
  return (
    <SlideLayout bg="paper" fg="ink" align="left" density="compact">
      <SlideEyebrow>10 · Relatório mensal automático</SlideEyebrow>
      <SlideHeading>Estrutura sugerida</SlideHeading>
      <SlideList variant="number" columns={2} items={STRUCTURE} />
      <SlideParagraph>
        O formato pode preservar a estrutura do relatório atualmente enviado à
        SABESP, com melhoria visual, gráficos de desempenho e análise automática
        dos indicadores.
      </SlideParagraph>
    </SlideLayout>
  )
}
