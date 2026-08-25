import { SlideFlowChain, SlideTag } from './blocks'
import { SlideEyebrow, SlideHeading, SlideLayout } from './layout'

const MAIN_CHAIN = [
  'Projeto executivo',
  'Liberação da frente',
  'Planejamento cria o card',
  'Treinamento',
  'Início do serviço + GPS',
  'Execução + evidências',
  'Ensaios',
  'Inspeção',
  'Finalização',
  'Auditoria da Qualidade',
]

export function FluxoGeral() {
  return (
    <SlideLayout bg="accent" fg="paper" align="center" density="compact">
      <SlideEyebrow>2 · Fluxo geral — início, meio e fim</SlideEyebrow>
      <SlideHeading>Do projeto executivo ao relatório mensal</SlideHeading>
      <SlideFlowChain steps={MAIN_CHAIN} />
      <div className="flex flex-col items-center gap-2 pt-2 text-xs sm:text-sm">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <SlideTag tone="green">Conforme</SlideTag>
          <span className="opacity-50">→</span>
          <span className="opacity-80">
            Card validado → Indicadores e relatório mensal
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <SlideTag tone="red">Não conforme</SlideTag>
          <span className="opacity-50">→</span>
          <span className="opacity-80">
            Não conformidade → Plano de ação → Verificação da eficácia → Card
            validado
          </span>
        </div>
      </div>
    </SlideLayout>
  )
}
