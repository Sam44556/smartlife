'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Task } from '@/types'
import {
  CheckCircle2,
  Circle,
  Trash2,
  Plus,
  Search,
  CalendarDays,
  Clock3,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react'

type FilterType = 'all' | 'pending' | 'done'

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [newTask, setNewTask] = useState('')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<FilterType>('all')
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
  const highPriority = tasks.filter(t => t.priority === 'high' && t.status !== 'done')
  const dueToday = tasks.filter(t => {
    if (!t.due_date || t.status === 'done') return false
    const due = new Date(t.due_date)
    const today = new Date()
    return due.toDateString() === today.toDateString()
  })

  const filteredTasks = tasks
    .filter(t => (filter === 'all' ? t.status !== 'archived' : t.status === filter))
    .filter(t => t.title.toLowerCase().includes(query.toLowerCase().trim()))

  const spotlightTasks = pending.slice(0, 3)

  function formatDate(date: string | null) {
    if (!date) return 'No due date'
    return new Date(date).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    })
  }

  function getPriorityStyles(priority: Task['priority']) {
    if (priority === 'high') return 'bg-rose-50 text-rose-600 border-rose-100'
    if (priority === 'low') return 'bg-slate-100 text-slate-600 border-slate-200'
    return 'bg-blue-50 text-blue-700 border-blue-100'
  }

  return (
    <div className="w-full min-w-0 space-y-6 overflow-x-hidden">
      <section className="rounded-3xl border border-blue-100 bg-gradient-to-br from-white via-blue-50/60 to-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">Task Overview</h1>
            <p className="mt-1 text-sm text-slate-500">
              Plan your day, track progress, and keep momentum with live updates.
            </p>
          </div>

          <form onSubmit={addTask} className="flex w-full max-w-xl flex-wrap gap-2 sm:flex-nowrap">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                value={newTask}
                onChange={e => setNewTask(e.target.value)}
                placeholder="Quick add a task..."
                className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !newTask.trim()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50 sm:w-auto"
            >
              <Plus size={16} />
              New Task
            </button>
          </form>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">All Tasks</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{tasks.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">In Progress</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{pending.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Completed</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{done.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Due Today</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{dueToday.length}</p>
        </div>
      </section>

      <section className="grid min-w-0 gap-6 xl:grid-cols-[1.1fr_1fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Ongoing Tasks</h2>
              <p className="text-sm text-slate-500">Prioritized focus items for today</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
              <Sparkles size={14} /> Live
            </span>
          </div>

          {spotlightTasks.length > 0 ? (
            <div className="space-y-3">
              {spotlightTasks.map(task => (
                <article
                  key={task.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-blue-200 hover:bg-blue-50/30"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => toggleTask(task)}
                        className="mt-0.5 text-slate-400 transition hover:text-blue-600"
                        aria-label="Mark task complete"
                      >
                        <Circle size={20} />
                      </button>
                      <div>
                        <p className="text-sm font-medium text-slate-800">{task.title}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-1">
                            <CalendarDays size={13} />
                            {formatDate(task.due_date)}
                          </span>
                          <span className={`rounded-full border px-2 py-1 font-medium ${getPriorityStyles(task.priority)}`}>
                            {task.priority}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-slate-300 transition hover:text-rose-500"
                      aria-label="Delete task"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
              No pending tasks yet. Add one above to get started.
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search tasks"
                className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div className="inline-flex w-full items-center rounded-xl border border-slate-200 bg-slate-50 p-1 sm:w-auto">
              <SlidersHorizontal size={14} className="mx-2 text-slate-400" />
              {(['all', 'pending', 'done'] as const).map(item => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`flex-1 rounded-lg px-2.5 py-1.5 text-xs font-medium capitalize transition sm:flex-none ${
                    filter === item
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {filteredTasks.map(task => (
              <div
                key={task.id}
                className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${
                  task.status === 'done'
                    ? 'border-blue-100 bg-blue-50/50'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <button
                  onClick={() => toggleTask(task)}
                  className={task.status === 'done' ? 'text-blue-600' : 'text-slate-400 hover:text-blue-600'}
                  aria-label={task.status === 'done' ? 'Mark task pending' : 'Mark task complete'}
                >
                  {task.status === 'done' ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                </button>

                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm ${task.status === 'done' ? 'text-slate-500 line-through' : 'text-slate-800'}`}>
                    {task.title}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                    <Clock3 size={13} />
                    <span>{formatDate(task.due_date)}</span>
                  </div>
                </div>

                <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${getPriorityStyles(task.priority)}`}>
                  {task.priority}
                </span>

                <button
                  onClick={() => deleteTask(task.id)}
                  className="text-slate-300 transition hover:text-rose-500"
                  aria-label="Delete task"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          {filteredTasks.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
              No tasks match this filter.
            </div>
          )}
        </div>
      </section>

      {highPriority.length > 0 && (
        <section className="rounded-2xl border border-rose-100 bg-rose-50/60 p-4 text-sm text-rose-700">
          <span className="font-semibold">Heads up:</span> You have {highPriority.length} high-priority task{highPriority.length > 1 ? 's' : ''} pending.
        </section>
      )}
    </div>
  )
}