import { SlideCard, SlideColumns, SlideList, SlideTag } from './blocks'
import { SlideEyebrow, SlideHeading, SlideLayout } from './layout'

const TREINAMENTO_ASSUNTOS = [
  'PES',
  'Política da Qualidade',
  'DDS',
  'Segurança',
  'Outros temas',
]

const AUDITORIA_VERIFICA = [
  'Preenchimento das informações',
  'Sequência dos registros',
  'Fotografias e GPS',
  'Treinamento',
  'Inspeções e ensaios',
  'Documentos',
  'Resultado final',
]

export function Qualidade() {
  return (
    <SlideLayout bg="paper" fg="ink" align="left" density="compact">
      <SlideEyebrow>6 · Aplicativo da Qualidade</SlideEyebrow>
      <SlideHeading>Treinamentos e auditoria / double check</SlideHeading>
      <SlideColumns>
        <SlideCard heading="Treinamentos da Qualidade">
          <SlideList items={TREINAMENTO_ASSUNTOS} />
          <p className="pt-2 text-sm opacity-70">
            Registra: assunto, instrutor, participantes, data, local, evidências
            e lista de presença.
          </p>
        </SlideCard>
        <SlideCard heading="Auditoria e double check">
          <SlideList items={AUDITORIA_VERIFICA} />
          <div className="flex flex-wrap gap-3 pt-2">
            <SlideTag tone="green">Conforme</SlideTag>
            <SlideTag tone="red">Não conforme</SlideTag>
            <SlideTag tone="amber">Pendente de complementação</SlideTag>
          </div>
        </SlideCard>
      </SlideColumns>
    </SlideLayout>
  )
}
