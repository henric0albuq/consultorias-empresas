import type { LucideIcon } from 'lucide-react'
import {
  ChartNoAxesCombined,
  ShieldAlert,
  ClipboardCheck,
  Gauge,
  Target,
  BriefcaseBusiness,
} from 'lucide-react'

export const services: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: 'Planejamento Estratégico',
    description: 'Definição de prioridades e caminhos alinhados aos objetivos e à realidade da empresa.',
    icon: ChartNoAxesCombined,
  },
  {
    title: 'Gestão de Riscos',
    description: 'Identificação de riscos relevantes para apoiar decisões mais preparadas e conscientes.',
    icon: ShieldAlert,
  },
  {
    title: 'Diagnósticos Gerenciais',
    description: 'Matriz SWOT, relatórios de feedback e planos de ação para analisar o negócio.',
    icon: ClipboardCheck,
  },
  {
    title: 'Acompanhamento de Indicadores',
    description: 'Organização de indicadores para acompanhar aspectos importantes da operação.',
    icon: Gauge,
  },
  {
    title: 'Prospecção Ativa B2B (SDR)',
    description: 'Estruturação de rotinas de prospecção e qualificação de oportunidades entre empresas.',
    icon: Target,
  },
  {
    title: 'Estruturação e Operação Comercial',
    description: 'Desenho de processos comerciais e apoio à organização da rotina de vendas.',
    icon: BriefcaseBusiness,
  },
]

export const pillars = [
  'Diagnóstico empresarial',
  'Planejamento estratégico',
  'Indicadores e gestão',
  'Estrutura comercial',
]
