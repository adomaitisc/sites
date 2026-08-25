import type { ComponentType } from 'react'

import { Cover } from './01-cover'
import { Objetivo } from './02-objetivo'
import { ConceitoCentral } from './03-conceito-central'
import { FluxoGeral } from './04-fluxo-geral'
import { InicioPlanejamento } from './05-inicio-planejamento'
import { EncarregadoJornada } from './06-encarregado-jornada'
import { EncarregadoDetalhes } from './07-encarregado-detalhes'
import { Almoxarife } from './08-almoxarife'
import { Qualidade } from './09-qualidade'
import { NaoConformidades } from './10-nao-conformidades'
import { DistribuicaoAbas } from './11-distribuicao-abas'
import { Indicadores } from './12-indicadores'
import { RelatorioMensal } from './13-relatorio-mensal'
import { TomoII } from './14-tomo-ii'
import { VisaoPerfil } from './15-visao-perfil'
import { Ganhos } from './16-ganhos'
import { MensagemFinal } from './17-mensagem-final'

export type SlideDefinition = {
  id: string
  title: string
  Component: ComponentType
}

/** The deck, in order. Add a slide component next to these and list it here. */
export const SLIDES: ReadonlyArray<SlideDefinition> = [
  { id: 'cover', title: 'Capa', Component: Cover },
  { id: 'objetivo', title: 'Objetivo da apresentação', Component: Objetivo },
  {
    id: 'conceito-central',
    title: 'Conceito central',
    Component: ConceitoCentral,
  },
  { id: 'fluxo-geral', title: 'Fluxo geral', Component: FluxoGeral },
  {
    id: 'inicio-planejamento',
    title: 'Início — Planejamento',
    Component: InicioPlanejamento,
  },
  {
    id: 'encarregado-jornada',
    title: 'Encarregado — jornada',
    Component: EncarregadoJornada,
  },
  {
    id: 'encarregado-detalhes',
    title: 'Encarregado — detalhes',
    Component: EncarregadoDetalhes,
  },
  { id: 'almoxarife', title: 'Almoxarife', Component: Almoxarife },
  { id: 'qualidade', title: 'Qualidade', Component: Qualidade },
  {
    id: 'nao-conformidades',
    title: 'Não conformidades e planos de ação',
    Component: NaoConformidades,
  },
  {
    id: 'distribuicao-abas',
    title: 'Distribuição automática — abas',
    Component: DistribuicaoAbas,
  },
  {
    id: 'indicadores',
    title: 'Indicadores de desempenho',
    Component: Indicadores,
  },
  {
    id: 'relatorio-mensal',
    title: 'Relatório mensal automático',
    Component: RelatorioMensal,
  },
  { id: 'tomo-ii', title: 'Adequação ao Tomo II', Component: TomoII },
  { id: 'visao-perfil', title: 'Visão por perfil', Component: VisaoPerfil },
  { id: 'ganhos', title: 'Ganhos esperados', Component: Ganhos },
  { id: 'mensagem-final', title: 'Mensagem final', Component: MensagemFinal },
]
