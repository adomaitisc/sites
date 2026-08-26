import { SlideList } from './blocks'
import { SlideEyebrow, SlideHeading, SlideLayout } from './layout'

const STAGES = [
  'Treinamento — resumo do PES, orientação da equipe, foto da equipe, ficha assinada',
  'Início do serviço — foto inicial, data e hora, coordenadas GPS, mapa com pin',
  'Execução — fotos das etapas, observações do encarregado, registro cronológico',
  'Ensaios — foto ou PDF do documento, tipo de ensaio, resultado e rastreabilidade',
  'Inspeção — checklist do PES, Conforme/Não conforme/Não aplicável, foto do item não conforme',
  'Finalização — foto final, data/hora/localização, envio para conferência da Qualidade',
]

export function EncarregadoDetalhes() {
  return (
    <SlideLayout bg="sabesp" fg="paper" align="left" density="compact">
      <SlideEyebrow>4 · Detalhes por etapa</SlideEyebrow>
      <SlideHeading>Jornada do encarregado</SlideHeading>
      <SlideList columns={2} items={STAGES} />
    </SlideLayout>
  )
}
