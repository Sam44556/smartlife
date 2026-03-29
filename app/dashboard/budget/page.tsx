'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Expense } from '@/types'
import { Plus } from 'lucide-react'

const CATEGORIES = ['food', 'transport', 'health', 'entertainment', 'other']

const CATEGORY_COLORS: Record<string, string> = {
  food: 'bg-blue-100 text-blue-700',
  transport: 'bg-sky-100 text-sky-700',
  health: 'bg-indigo-100 text-indigo-700',
  entertainment: 'bg-slate-100 text-slate-700',
  other: 'bg-slate-100 text-slate-600',
}

export default function BudgetPage() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('food')
  const [note, setNote] = useState('')
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const from = new Date()
      from.setDate(1)
      const { data } = await supabase
        .from('expenses')
        .select('*')
        .gte('expense_date', from.toISOString().split('T')[0])
        .order('created_at', { ascending: false })
      if (data) setExpenses(data as Expense[])
    }
    load()

    // Realtime
    const channel = supabase
      .channel('expenses-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'expenses' },
        payload => setExpenses(prev => [payload.new as Expense, ...prev])
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  async function addExpense(e: React.FormEvent) {
    e.preventDefault()
    if (!amount || isNaN(Number(amount))) return
    await supabase.from('expenses').insert({
      amount: parseFloat(amount),
      category,
      note: note.trim() || null,
      expense_date: new Date().toISOString().split('T')[0],
    })
    setAmount('')
    setNote('')
  }

  const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0)

  const byCategory = CATEGORIES.map(cat => ({
    cat,
    total: expenses
      .filter(e => e.category === cat)
      .reduce((sum, e) => sum + Number(e.amount), 0),
  })).filter(c => c.total > 0)

  return (
    <div className="max-w-2xl">
      <h1 className="mb-1 text-xl font-semibold text-slate-900">Budget</h1>
      <p className="mb-6 text-sm text-slate-500">This month's spending</p>

      {/* Total card */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
        <p className="mb-1 text-sm text-slate-500">Total spent this month</p>
        <p className="text-3xl font-semibold text-slate-900">${total.toFixed(2)}</p>
        {byCategory.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {byCategory.map(({ cat, total }) => (
              <span key={cat} className={`text-xs px-2.5 py-1 rounded-full font-medium ${CATEGORY_COLORS[cat]}`}>
                {cat} ${total.toFixed(2)}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Add expense */}
      <form onSubmit={addExpense} className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-sm font-medium text-slate-700">Log an expense</h2>
        <div className="mb-3 flex gap-3">
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="Amount ($)"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            required
            className="w-32 rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="flex-1 rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {CATEGORIES.map(c => (
              <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
            ))}
          </select>
        </div>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Note (optional)"
            value={note}
            onChange={e => setNote(e.target.value)}
            className="flex-1 rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={!amount}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus size={16} /> Add
          </button>
        </div>
      </form>

      {/* Expense list */}
      <div className="space-y-2">
        {expenses.map(expense => (
          <div
            key={expense.id}
            className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3"
          >
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${CATEGORY_COLORS[expense.category]}`}>
              {expense.category}
            </span>
            <span className="flex-1 text-sm text-slate-700">{expense.note || '—'}</span>
            <span className="text-sm font-semibold text-slate-900">${Number(expense.amount).toFixed(2)}</span>
            <span className="text-xs text-slate-400">{expense.expense_date}</span>
          </div>
        ))}
      </div>

      {expenses.length === 0 && (
        <div className="py-16 text-center text-sm text-slate-400">
          No expenses this month. Log one above or tell the AI chatbot.
        </div>
      )}
    </div>
  )
}