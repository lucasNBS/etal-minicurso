export type Priority = 'high' | 'medium' | 'low'
export type StatusFilter = 'all' | 'pending' | 'completed'

export interface Task {
  id: string
  name: string
  description: string
  priority: Priority
  dueDate: string
  completed: boolean
}
