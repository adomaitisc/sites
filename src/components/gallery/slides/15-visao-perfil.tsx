import { SlideEyebrow, SlideHeading, SlideLayout } from './layout'

const ROLES = [
  { name: 'Planejamento', summary: 'Cria e libera cards' },
  { name: 'Encarregado', summary: 'Executa e registra serviços' },
  { name: 'Almoxarife', summary: 'Registra materiais' },
  { name: 'Qualidade', summary: 'Treina, audita e valida' },
  { name: 'Gestão', summary: 'Analisa indicadores e relatórios' },
]

export function VisaoPerfil() {
  return (
    <SlideLayout bg="accent" fg="paper" align="center" density="compact">
      <SlideEyebrow>12 · Visão por perfil</SlideEyebrow>
      <SlideHeading>Sistema DASCO Qualidade em Campo</SlideHeading>
      <div className="flex flex-wrap items-stretch justify-center gap-4 pt-2">
        {ROLES.map((role) => (
          <div
            key={role.name}
            className="flex w-40 flex-col items-center gap-1.5 rounded-md border border-current/40 px-4 py-5 text-center"
          >
            <p className="text-base font-semibold sm:text-lg">{role.name}</p>
            <p className="text-xs opacity-70 sm:text-sm">{role.summary}</p>
          </div>
        ))}
      </div>
    </SlideLayout>
  )
}
