import type { Task } from '../types'

export const MOCK_TASKS: Task[] = [
  {
    id: 'planejamento',
    name: 'Planejar o minicurso',
    description: 'Definir conteúdo, preparar exemplos e organizar os slides.',
    priority: 'high',
    dueDate: '2026-12-15',
    completed: false,
  },
  {
    id: 'configuracao',
    name: 'Configurar o projeto',
    description:
      'Inicializar o frontend com Vite, React, TypeScript e Tailwind.',
    priority: 'medium',
    dueDate: '2026-12-10',
    completed: false,
  },
  {
    id: 'tema',
    name: 'Definir tema do projeto',
    description: 'Escolher a proposta e os principais recursos da aplicação.',
    priority: 'low',
    dueDate: '2026-12-05',
    completed: true,
  },
  {
    id: 'api',
    name: 'Criar API de tarefas',
    description:
      'Implementar os endpoints de listagem, criação, edição e exclusão.',
    priority: 'high',
    dueDate: '2026-12-12',
    completed: false,
  },
  {
    id: 'listagem',
    name: 'Implementar listagem',
    description:
      'Exibir as tarefas em grade com filtros de nome, prioridade e estado.',
    priority: 'medium',
    dueDate: '2026-12-14',
    completed: false,
  },
  {
    id: 'formulario',
    name: 'Formulário de tarefa',
    description:
      'Criar o formulário de criação e edição com validação de dados.',
    priority: 'medium',
    dueDate: '2026-12-16',
    completed: false,
  },
  {
    id: 'layout',
    name: 'Definir o layout',
    description: 'Desenhar o layout principal da aplicação e componentes base.',
    priority: 'low',
    dueDate: '2026-12-03',
    completed: true,
  },
  {
    id: 'integracao',
    name: 'Integrar com o backend',
    description:
      'Conectar a aplicação à API utilizando Axios e TanStack Query.',
    priority: 'high',
    dueDate: '2026-12-17',
    completed: false,
  },
  {
    id: 'testes',
    name: 'Escrever os testes',
    description:
      'Adicionar testes dos principais componentes com Vitest e RTL.',
    priority: 'low',
    dueDate: '2026-12-18',
    completed: false,
  },
]
