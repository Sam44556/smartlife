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
      <h1 className="text-xl font-semibold text-gray-900 mb-1">Habits</h1>
      <p className="text-sm text-gray-500 mb-6">Track your daily habits</p>

      {/* Progress */}
      {totalCount > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-6">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-medium text-gray-700">Today's progress</span>
            <span className="text-sm font-semibold text-blue-600">{completedCount}/{totalCount}</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-2">{percentage}% complete</p>
        </div>
      )}

      {/* Add habit */}
      <form onSubmit={addHabit} className="flex gap-3 mb-6">
        <input
          value={newHabit}
          onChange={e => setNewHabit(e.target.value)}
          placeholder="New habit (e.g. Morning run, Drink water)"
          className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={!newHabit.trim()}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50"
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
                  ? 'bg-green-50 border-green-200'
                  : 'bg-white border-gray-200 hover:border-blue-300'
              }`}
            >
              {done
                ? <CheckCircle2 size={22} className="text-green-500 shrink-0" />
                : <Circle size={22} className="text-gray-300 shrink-0" />
              }
              <span className={`text-sm font-medium ${done ? 'text-green-700 line-through' : 'text-gray-800'}`}>
                {habit.name}
              </span>
              {done && <span className="ml-auto text-xs text-green-500">Done today</span>}
            </button>
          )
        })}
      </div>

      {habits.length === 0 && (
        <div className="text-center py-16 text-gray-400 text-sm">
          No habits yet. Add one above or ask the AI chatbot.
        </div>
      )}
    </div>
  )
}