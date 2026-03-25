import { createClient } from '@/lib/supabase/server'
import { AIResponse } from '@/types'

export async function dispatch(result: AIResponse, userId: string) {
  const supabase = await createClient()

  switch (result.action) {
    case 'create_task': {
      const { error } = await supabase.from('tasks').insert({
        user_id: userId,
        title: result.data?.title ?? 'Untitled task',
        due_date: result.data?.due_date ?? null,
        priority: result.data?.priority ?? 'normal',
        status: 'pending',
      })
      return error
    }

    case 'complete_task': {
      const { data: tasks } = await supabase
        .from('tasks')
        .select('id, title')
        .eq('user_id', userId)
        .eq('status', 'pending')

      const match = tasks?.find(t =>
        t.title.toLowerCase().includes((result.data?.task_name ?? '').toLowerCase())
      )
      if (match) {
        const { error } = await supabase
          .from('tasks')
          .update({ status: 'done', updated_at: new Date().toISOString() })
          .eq('id', match.id)
        return error
      }
      return null
    }

    case 'delete_task': {
      const { data: tasks } = await supabase
        .from('tasks')
        .select('id, title')
        .eq('user_id', userId)

      const match = tasks?.find(t =>
        t.title.toLowerCase().includes((result.data?.task_name ?? '').toLowerCase())
      )
      if (match) {
        const { error } = await supabase
          .from('tasks')
          .delete()
          .eq('id', match.id)
        return error
      }
      return null
    }

    case 'add_expense': {
      const { error } = await supabase.from('expenses').insert({
        user_id: userId,
        amount: result.data?.amount ?? 0,
        category: result.data?.category ?? 'other',
        note: result.data?.note ?? null,
        expense_date: new Date().toISOString().split('T')[0],
      })
      return error
    }

    case 'log_habit': {
      const { data: habits } = await supabase
        .from('habits')
        .select('id, name')
        .eq('user_id', userId)

      const match = habits?.find(h =>
        h.name.toLowerCase().includes((result.data?.habit_name ?? '').toLowerCase())
      )
      if (match) {
        const { error } = await supabase.from('habit_logs').upsert({
          user_id: userId,
          habit_id: match.id,
          logged_date: new Date().toISOString().split('T')[0],
          completed: true,
        })
        return error
      }
      return null
    }

    default:
      return null
  }
}