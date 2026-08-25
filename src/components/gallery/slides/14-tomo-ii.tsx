import { SlideTable } from './blocks'
import { SlideEyebrow, SlideHeading, SlideLayout } from './layout'

const ROWS = [
  {
    label: 'Planejamento das atividades',
    value: 'Card originado pelo Planejamento',
  },
  {
    label: 'Identificação do serviço',
    value: 'Contrato, trecho, PVs, endereço e tipo de serviço',
  },
  {
    label: 'Procedimento aplicável',
    value: 'PES e revisão vinculados ao card',
  },
  {
    label: 'Competência e orientação',
    value: 'Registro de treinamento da equipe',
  },
  { label: 'Rastreabilidade', value: 'Data, hora, usuário, GPS e histórico' },
  {
    label: 'Controle da execução',
    value: 'Fotografias do início, execução e finalização',
  },
  { label: 'Inspeção', value: 'Checklist específico de cada PES' },
  {
    label: 'Controle de ensaios',
    value: 'Registro, documento, resultado e validação',
  },
  {
    label: 'Controle de materiais',
    value: 'NF, quantidade, inspeção, RI e armazenamento',
  },
  { label: 'Tratamento de desvios', value: 'Não conformidade e plano de ação' },
  {
    label: 'Verificação independente',
    value: 'Auditoria/double check da Qualidade',
  },
  {
    label: 'Evidência objetiva',
    value: 'Fotos, documentos, listas e registros',
  },
  {
    label: 'Monitoramento',
    value: 'Indicadores por contrato, serviço e responsável',
  },
  { label: 'Prestação de contas', value: 'Relatório mensal automático' },
]

export function TomoII() {
  return (
    <SlideLayout bg="paper" fg="ink" align="left" density="compact">
      <SlideEyebrow>11 · Adequação ao Tomo II da SABESP</SlideEyebrow>
      <SlideHeading>
        Necessidade de controle × Resposta da aplicação
      </SlideHeading>
      <SlideTable
        headers={['Necessidade de controle', 'Resposta da aplicação']}
        rows={ROWS}
      />
    </SlideLayout>
  )
}
