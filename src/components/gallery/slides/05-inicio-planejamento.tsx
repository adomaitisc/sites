import { SlideList } from './blocks'
import { SlideEyebrow, SlideHeading, SlideLayout } from './layout'

const CARD_FIELDS = [
  'Contrato',
  'Coletor',
  'Rua e localização',
  'Bairro, cidade e estado',
  'Um ou mais PVs',
  'Identificação do trecho',
  'Tipo de serviço',
  'PES aplicável',
  'Encarregado responsável',
  'Equipe',
  'Ensaio previsto, quando aplicável',
  'Data prevista de início',
  'Data prevista de término',
]

export function InicioPlanejamento() {
  return (
    <SlideLayout bg="paper" fg="ink" align="left" density="compact">
      <SlideEyebrow>
        3 · Início — geração do card pelo Planejamento
      </SlideEyebrow>
      <SlideHeading>Informações do card</SlideHeading>
      <SlideList columns={2} items={CARD_FIELDS} />
      <div className="w-full rounded-md border border-current/20 p-4 text-sm">
        <p className="mb-1 font-semibold">Exemplo — Contrato Mandi</p>
        <p className="opacity-80">
          Coletor Tronco CT Mandi Montante · PV 35, 36, 37 e 38 · Estrada do
          Pinheirinho Velho, S/N — Sítio Mato Dentro — Itaquaquecetuba/SP · Vala
          Aberta · PES.02 — Revisão 00
        </p>
      </div>
      <p className="text-sm opacity-70">
        O card é liberado para o encarregado e passa a ser a unidade central de
        rastreabilidade do serviço.
      </p>
    </SlideLayout>
  )
}
