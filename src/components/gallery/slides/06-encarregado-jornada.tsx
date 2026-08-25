import { SlideFlowChain } from './blocks'
import { SlideEyebrow, SlideHeading, SlideLayout } from './layout'

const STEPS = [
  'Treinamento',
  'Início do serviço + GPS',
  'Execução + evidências',
  'Ensaios',
  'Inspeção (checklist do PES)',
  'Finalização',
]

export function EncarregadoJornada() {
  return (
    <SlideLayout bg="cyan" fg="paper" align="center" density="compact">
      <SlideEyebrow>4 · Meio — aplicativo de campo do encarregado</SlideEyebrow>
      <SlideHeading>
        Uma jornada simples, visual, pensada para o celular
      </SlideHeading>
      <p className="max-w-2xl text-balance text-sm opacity-80 sm:text-base">
        O encarregado acessa apenas os cards atribuídos a ele. Sem gráficos,
        menus gerenciais ou funções administrativas.
      </p>
      <SlideFlowChain steps={STEPS} />
    </SlideLayout>
  )
}
