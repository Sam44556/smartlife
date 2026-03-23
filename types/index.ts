export type ActionType =
  | 'create_task'
  | 'complete_task'
  | 'delete_task'
  | 'add_expense'
  | 'log_habit'
  | 'get_summary'
  | 'general_chat'

export interface AIResponse {
  action: ActionType
  reply: string
  data?: {
    title?: string
    due_date?: string
    priority?: 'low' | 'normal' | 'high'
    task_name?: string
    amount?: number
    category?: string
    note?: string
    habit_name?: string
  }
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export interface Task {
  id: string
  user_id: string
  title: string
  status: 'pending' | 'done' | 'archived'
  priority: 'low' | 'normal' | 'high'
  due_date: string | null
  created_at: string
  updated_at: string
}

export interface Habit {
  id: string
  user_id: string
  name: string
  frequency: string
  created_at: string
}

export interface Expense {
  id: string
  user_id: string
  amount: number
  category: string
  note: string | null
  expense_date: string
  created_at: string
}