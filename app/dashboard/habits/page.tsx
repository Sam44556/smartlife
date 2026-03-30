'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Habit } from '@/types'
import {
  Plus,
  CheckCircle2,
  Circle,
  Flame,
  CalendarDays,
  TrendingUp,
  Sparkles,
} from 'lucide-react'

interface HabitLogRow {
  habit_id: string
  logged_date: string
}

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([])
  const [loggedToday, setLoggedToday] = useState<Set<string>>(new Set())
  const [dailyCompletions, setDailyCompletions] = useState<Record<string, number>>({})
  const [newHabit, setNewHabit] = useState('')
  const [viewMode, setViewMode] = useState<'week' | 'month' | 'year'>('week')
  const supabase = createClient()
  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    async function load() {
      const historyStart = new Date()
      historyStart.setDate(historyStart.getDate() - 45)
      const historyStartDate = historyStart.toISOString().split('T')[0]

      const { data: habitsData } = await supabase
        .from('habits')
        .select('*')
        .order('created_at', { ascending: true })

      const { data: logsData } = await supabase
        .from('habit_logs')
        .select('habit_id, logged_date')
        .gte('logged_date', historyStartDate)
        .eq('completed', true)

      if (habitsData) setHabits(habitsData as Habit[])
      if (logsData) {
        const typedLogs = logsData as HabitLogRow[]

        setLoggedToday(
          new Set(
            typedLogs
              .filter(log => log.logged_date === today)
              .map(log => log.habit_id)
          )
        )

        const dateMap: Record<string, Set<string>> = {}
        typedLogs.forEach(log => {
          if (!dateMap[log.logged_date]) dateMap[log.logged_date] = new Set()
          dateMap[log.logged_date].add(log.habit_id)
        })

        const completionMap: Record<string, number> = {}
        Object.keys(dateMap).forEach(date => {
          completionMap[date] = dateMap[date].size
        })

        setDailyCompletions(completionMap)
      }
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
      setLoggedToday(prev => {
        const s = new Set(prev)
        s.delete(habitId)
        return s
      })
      setDailyCompletions(prev => ({
        ...prev,
        [today]: Math.max((prev[today] || 1) - 1, 0),
      }))
    } else {
      await supabase.from('habit_logs').upsert({
        habit_id: habitId,
        logged_date: today,
        completed: true,
      })
      setLoggedToday(prev => new Set([...prev, habitId]))
      setDailyCompletions(prev => ({
        ...prev,
        [today]: (prev[today] || 0) + 1,
      }))
    }
  }

  const completedCount = loggedToday.size
  const totalCount = habits.length
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  const weekDays = getCurrentWeekDays()
  const weekTotal = weekDays.reduce((acc, day) => acc + (dailyCompletions[day.iso] || 0), 0)
  const weekCapacity = Math.max(totalCount * 7, 1)
  const weekRate = Math.round((weekTotal / weekCapacity) * 100)
  const streakDays = getCurrentStreak(dailyCompletions)

  const miniSeries = weekDays.map(day => ({
    label: day.label,
    value: dailyCompletions[day.iso] || 0,
  }))

  const bestDay = miniSeries.reduce(
    (best, point) => (point.value > best.value ? point : best),
    { label: miniSeries[0]?.label || 'Mon', value: miniSeries[0]?.value || 0 }
  )

  return (
    <div className="w-full min-w-0 space-y-6 overflow-x-hidden">
      <section className="rounded-3xl border border-blue-200 bg-[radial-gradient(circle_at_top,#eff6ff_0%,#dbeafe_55%,#bfdbfe_100%)] p-5 text-blue-950 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Habit Detail</h1>
            <p className="mt-1 text-sm text-blue-800">Build consistency, one day at a time.</p>
          </div>

          <form onSubmit={addHabit} className="flex w-full max-w-lg flex-wrap gap-2 sm:flex-nowrap">
            <input
              value={newHabit}
              onChange={e => setNewHabit(e.target.value)}
              placeholder="Add a habit (e.g. Drink water)"
              className="w-full rounded-xl border border-blue-200 bg-white px-3 py-2.5 text-sm text-blue-900 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/20"
            />
            <button
              type="submit"
              disabled={!newHabit.trim()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-400 disabled:opacity-50 sm:w-auto"
            >
              <Plus size={16} />
              Add
            </button>
          </form>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {weekDays.map(day => (
            <span
              key={day.iso}
              className={`rounded-xl border px-3 py-2 text-center text-xs ${
                day.iso === today
                  ? 'border-blue-400 bg-blue-600 text-white'
                  : 'border-blue-200 bg-white text-blue-800'
              }`}
            >
              <strong className="block text-sm">{day.date}</strong>
              <span>{day.label}</span>
            </span>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-white px-4 py-3 text-sm">
          <p className="inline-flex items-center gap-2 text-blue-900">
            <Flame size={16} className="text-blue-600" />
            {streakDays} day streak. Keep your momentum alive.
          </p>
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">Details</span>
        </div>
      </section>

      <section className="grid min-w-0 gap-6 xl:grid-cols-[1fr_1.1fr]">
        <div className="rounded-3xl border border-blue-200 bg-white p-5 text-blue-950 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Task Completion</h2>
            <span className="text-xs text-blue-600">16/{Math.max(totalCount, 16)} goal ref</span>
          </div>

          <div className="flex justify-center py-4">
            <div
              className="grid h-52 w-52 place-items-center rounded-full"
              style={{
                background: `conic-gradient(#2563eb ${percentage}%, #bfdbfe ${percentage}% 100%)`,
              }}
            >
              <div className="grid h-40 w-40 place-items-center rounded-full bg-white text-center">
                <p className="text-xs text-blue-600">{completedCount}/{Math.max(totalCount, 1)}</p>
                <p className="text-5xl font-semibold text-blue-700">{percentage}%</p>
                <p className="text-sm text-blue-800">Habits Completed</p>
              </div>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <button
              onClick={() => setViewMode('week')}
              className={`rounded-lg py-2 text-sm font-medium transition ${
                viewMode === 'week' ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-700'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setViewMode('month')}
              className={`rounded-lg py-2 text-sm font-medium transition ${
                viewMode === 'month' ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-700'
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setViewMode('year')}
              className={`rounded-lg py-2 text-sm font-medium transition ${
                viewMode === 'year' ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-700'
              }`}
            >
              Year
            </button>
          </div>
        </div>

        <div className="space-y-4 rounded-3xl border border-blue-200 bg-white p-5 text-blue-950 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Your Analytics</h2>
              <p className="mt-1 text-sm text-blue-700">Track progress and celebrate consistency.</p>
            </div>
            <Sparkles size={18} className="text-blue-600" />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <article className="rounded-2xl bg-blue-100 p-4 text-blue-950">
              <p className="text-4xl font-semibold">{completedCount}</p>
              <p className="mt-2 text-sm font-medium">Completed today</p>
              <p className="mt-1 text-xs text-blue-700">You are building strong momentum.</p>
            </article>

            <article className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
              <p className="text-4xl font-semibold text-blue-700">{streakDays}</p>
              <p className="mt-2 text-sm font-medium text-blue-900">Streak days</p>
              <p className="mt-1 text-xs text-blue-700">Consistency turns into identity.</p>
            </article>
          </div>

          <article className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-medium text-blue-900">Activity Rate Over Time</h3>
              <span className="inline-flex items-center gap-1 text-xs text-blue-700">
                <TrendingUp size={13} />
                {weekRate}%
              </span>
            </div>
            <div className="flex h-24 items-end gap-2">
              {miniSeries.map(point => (
                <div key={point.label} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-blue-700 to-blue-400"
                    style={{ height: `${Math.max(16, (point.value / Math.max(totalCount, 1)) * 100)}%` }}
                  />
                  <span className="text-[10px] text-blue-700">{point.label}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-blue-700">Best day: {bestDay.label} ({bestDay.value} completions)</p>
          </article>

          <article className="rounded-2xl border border-blue-200 bg-white p-4">
            <h3 className="mb-3 text-sm font-medium text-blue-900">Habit Tracker</h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {habits.map(habit => {
                const done = loggedToday.has(habit.id)
                return (
                  <button
                    key={habit.id}
                    onClick={() => toggleHabit(habit.id)}
                    className={`rounded-xl border px-3 py-3 text-left transition ${
                      done
                        ? 'border-blue-300 bg-blue-100'
                        : 'border-blue-200 bg-white hover:border-blue-400'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {done ? (
                        <CheckCircle2 size={17} className="text-blue-700" />
                      ) : (
                        <Circle size={17} className="text-blue-400" />
                      )}
                      <p className={`truncate text-sm font-medium ${done ? 'text-blue-900' : 'text-blue-800'}`}>
                        {habit.name}
                      </p>
                    </div>
                    <p className="mt-2 text-xs text-blue-700">{done ? 'Done today' : 'Tap to complete today'}</p>
                  </button>
                )
              })}
            </div>
          </article>
        </div>
      </section>

      {habits.length === 0 && (
        <div className="rounded-2xl border border-dashed border-blue-300 bg-white py-12 text-center text-sm text-blue-700">
          No habits yet. Add your first habit above.
        </div>
      )}

      <section className="rounded-2xl border border-blue-200 bg-white p-4 text-sm text-blue-700">
        <p className="inline-flex items-center gap-2 font-medium text-blue-900">
          <CalendarDays size={16} className="text-blue-600" />
          Daily affirmation
        </p>
        <p className="mt-2 rounded-xl bg-blue-50 px-3 py-2 text-blue-800">
          My mind is calm, my heart is open, and my spirit is strong.
        </p>
      </section>
    </div>
  )
}

function getCurrentWeekDays() {
  const now = new Date()
  const dayOfWeek = now.getDay()
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  const monday = new Date(now)
  monday.setDate(now.getDate() + mondayOffset)

  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + i)
    return {
      iso: date.toISOString().split('T')[0],
      label: date.toLocaleDateString(undefined, { weekday: 'short' }),
      date: date.toLocaleDateString(undefined, { day: '2-digit' }),
    }
  })
}

function getCurrentStreak(dailyCompletions: Record<string, number>) {
  let streak = 0
  const cursor = new Date()

  while (true) {
    const key = cursor.toISOString().split('T')[0]
    if ((dailyCompletions[key] || 0) > 0) {
      streak += 1
      cursor.setDate(cursor.getDate() - 1)
    } else {
      break
    }
  }

  return streak
}