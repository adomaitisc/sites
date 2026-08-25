import { SlideFlowChain, SlideList, SlideParagraph } from './blocks'
import { SlideEyebrow, SlideHeading, SlideLayout } from './layout'

const CHAIN = [
  'Nota fiscal',
  'Quantidade',
  'Inspeção (FQM)',
  'Ensaio ou RI',
  'Armazenamento',
  'Aba Materiais',
]

const STAGES = [
  'Nota fiscal — foto da NF, número, fornecedor, data, material, quantidade',
  'Quantidade — conferência entre recebido e NF, Conforme ou Não conforme',
  'Inspeção — condições da FQM, verificação visual, critérios do material',
  'Ensaio ou RI — foto/PDF do documento, identificação, resultado, selo SABESP',
  'Armazenamento — foto do material, condições de conservação, identificação',
]

export function Almoxarife() {
  return (
    <SlideLayout bg="paper" fg="ink" align="left" density="compact">
      <SlideEyebrow>5 · Aplicativo de campo do almoxarife</SlideEyebrow>
      <SlideHeading>Fluxo de recebimento de materiais</SlideHeading>
      <SlideFlowChain steps={CHAIN} />
      <SlideList columns={2} items={STAGES} />
      <SlideParagraph>
        Evolução prevista: leitura da NF por reconhecimento de imagem, para
        preencher automaticamente número, fornecedor, data, materiais e
        quantidades.
      </SlideParagraph>
    </SlideLayout>
  )
}
