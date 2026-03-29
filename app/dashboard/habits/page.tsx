'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Habit } from '@/types'
import { Plus, CheckCircle2, Circle } from 'lucide-react'

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([])
  const [loggedToday, setLoggedToday] = useState<Set<string>>(new Set())
  const [newHabit, setNewHabit] = useState('')
  const supabase = createClient()
  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    async function load() {
      const { data: habitsData } = await supabase
        .from('habits')
        .select('*')
        .order('created_at', { ascending: true })

      const { data: logsData } = await supabase
        .from('habit_logs')
        .select('habit_id')
        .eq('logged_date', today)
        .eq('completed', true)

      if (habitsData) setHabits(habitsData as Habit[])
      if (logsData) setLoggedToday(new Set(logsData.map(l => l.habit_id)))
    }
    load()
  }, [])

  async function addHabit(e: React.FormEvent) {
    e.preventDefault()
    if (!newHabit.trim()) return
    const { data } = await supabase
      .from('habits')
      .insert({ name: newHabit.trim() })
      .select()
      .single()
    if (data) setHabits(prev => [...prev, data as Habit])
    setNewHabit('')
  }

  async function toggleHabit(habitId: string) {
    const isLogged = loggedToday.has(habitId)
    if (isLogged) {
      await supabase
        .from('habit_logs')
        .delete()
        .eq('habit_id', habitId)
        .eq('logged_date', today)
      setLoggedToday(prev => { const s = new Set(prev); s.delete(habitId); return s })
    } else {
      await supabase.from('habit_logs').upsert({
        habit_id: habitId,
        logged_date: today,
        completed: true,
      })
      setLoggedToday(prev => new Set([...prev, habitId]))
    }
  }

  const completedCount = loggedToday.size
  const totalCount = habits.length
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <div className="max-w-2xl">
      <h1 className="mb-1 text-xl font-semibold text-slate-900">Habits</h1>
      <p className="mb-6 text-sm text-slate-500">Track your daily habits</p>

      {/* Progress */}
      {totalCount > 0 && (
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">Today's progress</span>
            <span className="text-sm font-semibold text-blue-600">{completedCount}/{totalCount}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-500 transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-400">{percentage}% complete</p>
        </div>
      )}

      {/* Add habit */}
      <form onSubmit={addHabit} className="flex gap-3 mb-6">
        <input
          value={newHabit}
          onChange={e => setNewHabit(e.target.value)}
          placeholder="New habit (e.g. Morning run, Drink water)"
          className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={!newHabit.trim()}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          <Plus size={16} /> Add
        </button>
      </form>

      {/* Habit list */}
      <div className="space-y-2">
        {habits.map(habit => {
          const done = loggedToday.has(habit.id)
          return (
            <button
              key={habit.id}
              onClick={() => toggleHabit(habit.id)}
              className={`w-full flex items-center gap-4 px-4 py-4 rounded-xl border transition text-left ${
                done
                  ? 'border-blue-200 bg-blue-50'
                  : 'border-slate-200 bg-white hover:border-blue-300'
              }`}
            >
              {done
                ? <CheckCircle2 size={22} className="shrink-0 text-blue-600" />
                : <Circle size={22} className="shrink-0 text-slate-300" />
              }
              <span className={`text-sm font-medium ${done ? 'text-blue-700 line-through' : 'text-slate-800'}`}>
                {habit.name}
              </span>
              {done && <span className="ml-auto text-xs text-blue-600">Done today</span>}
            </button>
          )
        })}
      </div>

      {habits.length === 0 && (
        <div className="py-16 text-center text-sm text-slate-400">
          No habits yet. Add one above or ask the AI chatbot.
        </div>
      )}
    </div>
  )
}