import { SlideFlowChain } from './blocks'
import { SlideEyebrow, SlideHeading, SlideLayout } from './layout'

const CHAIN = [
  'Planejar',
  'Orientar',
  'Executar',
  'Registrar',
  'Inspecionar',
  'Ensaiar',
  'Auditar',
  'Corrigir',
  'Medir',
  'Reportar',
]

export function MensagemFinal() {
  return (
    <SlideLayout bg="navy" fg="paper" align="center">
      <SlideEyebrow>14 · Mensagem final</SlideEyebrow>
      <SlideHeading>Da atividade planejada à evidência auditável</SlideHeading>
      <SlideFlowChain steps={CHAIN} />
      <p className="max-w-2xl text-balance text-sm opacity-80 sm:text-base">
        O resultado esperado é um processo único, simples no campo e robusto
        para a Gestão e para a SABESP.
      </p>
    </SlideLayout>
  )
}
