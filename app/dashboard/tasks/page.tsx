'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Task } from '@/types'
import { CheckCircle2, Circle, Trash2, Plus } from 'lucide-react'

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [newTask, setNewTask] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    // Load tasks
    async function load() {
      const { data } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })
      if (data) setTasks(data as Task[])
    }
    load()

    // Realtime subscription
    const channel = supabase
      .channel('tasks-realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'tasks',
      }, payload => {
        if (payload.eventType === 'INSERT') {
          setTasks(prev => [payload.new as Task, ...prev])
        } else if (payload.eventType === 'UPDATE') {
          setTasks(prev =>
            prev.map(t => t.id === payload.new.id ? payload.new as Task : t)
          )
        } else if (payload.eventType === 'DELETE') {
          setTasks(prev => prev.filter(t => t.id !== payload.old.id))
        }
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  async function addTask(e: React.FormEvent) {
    e.preventDefault()
    if (!newTask.trim()) return
    setLoading(true)
    await supabase.from('tasks').insert({
      title: newTask.trim(),
      status: 'pending',
      priority: 'normal',
    })
    setNewTask('')
    setLoading(false)
  }

  async function toggleTask(task: Task) {
    await supabase
      .from('tasks')
      .update({
        status: task.status === 'done' ? 'pending' : 'done',
        updated_at: new Date().toISOString(),
      })
      .eq('id', task.id)
  }

  async function deleteTask(id: string) {
    await supabase.from('tasks').delete().eq('id', id)
  }

  const pending = tasks.filter(t => t.status === 'pending')
  const done = tasks.filter(t => t.status === 'done')

  return (
    <div className="max-w-2xl">
      <h1 className="mb-1 text-xl font-semibold text-slate-900">Tasks</h1>
      <p className="mb-6 text-sm text-slate-500">
        Updates live — also try adding tasks via the AI chat
      </p>

      {/* Add task */}
      <form onSubmit={addTask} className="mb-8 flex gap-3">
        <input
          value={newTask}
          onChange={e => setNewTask(e.target.value)}
          placeholder="Add a new task..."
          className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={loading || !newTask.trim()}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          <Plus size={16} /> Add
        </button>
      </form>

      {/* Pending tasks */}
      {pending.length > 0 && (
        <div className="mb-6">
          <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-400">
            Pending ({pending.length})
          </h2>
          <div className="space-y-2">
            {pending.map(task => (
              <div
                key={task.id}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
              >
                <button onClick={() => toggleTask(task)} className="text-slate-400 transition hover:text-blue-600">
                  <Circle size={20} />
                </button>
                <span className="flex-1 text-sm text-slate-800">{task.title}</span>
                {task.due_date && (
                  <span className="text-xs text-slate-400">{task.due_date}</span>
                )}
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  task.priority === 'high'
                    ? 'bg-red-50 text-red-600'
                    : task.priority === 'low'
                    ? 'bg-slate-100 text-slate-500'
                    : 'bg-blue-50 text-blue-600'
                }`}>
                  {task.priority}
                </span>
                <button onClick={() => deleteTask(task.id)} className="text-slate-300 transition hover:text-red-500">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Done tasks */}
      {done.length > 0 && (
        <div>
          <h2 className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-400">
            Completed ({done.length})
          </h2>
          <div className="space-y-2">
            {done.map(task => (
              <div
                key={task.id}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-blue-50/40 px-4 py-3"
              >
                <button onClick={() => toggleTask(task)} className="text-blue-600 transition hover:text-slate-500">
                  <CheckCircle2 size={20} />
                </button>
                <span className="flex-1 text-sm text-slate-500 line-through">{task.title}</span>
                <button onClick={() => deleteTask(task.id)} className="text-slate-300 transition hover:text-red-500">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tasks.length === 0 && (
        <div className="py-16 text-center text-sm text-slate-400">
          No tasks yet. Add one above or ask the AI chatbot.
        </div>
      )}
    </div>
  )
}