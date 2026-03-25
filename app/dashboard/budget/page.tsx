'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Expense } from '@/types'
import { Plus } from 'lucide-react'

const CATEGORIES = ['food', 'transport', 'health', 'entertainment', 'other']

const CATEGORY_COLORS: Record<string, string> = {
  food: 'bg-orange-100 text-orange-700',
  transport: 'bg-blue-100 text-blue-700',
  health: 'bg-green-100 text-green-700',
  entertainment: 'bg-purple-100 text-purple-700',
  other: 'bg-gray-100 text-gray-600',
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
      <h1 className="text-xl font-semibold text-gray-900 mb-1">Budget</h1>
      <p className="text-sm text-gray-500 mb-6">This month's spending</p>

      {/* Total card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 mb-6">
        <p className="text-sm text-gray-500 mb-1">Total spent this month</p>
        <p className="text-3xl font-semibold text-gray-900">${total.toFixed(2)}</p>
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
      <form onSubmit={addExpense} className="bg-white border border-gray-200 rounded-2xl p-5 mb-6">
        <h2 className="text-sm font-medium text-gray-700 mb-4">Log an expense</h2>
        <div className="flex gap-3 mb-3">
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="Amount ($)"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            required
            className="w-32 border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="flex-1 border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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
            className="flex-1 border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={!amount}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50"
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
            className="flex items-center gap-4 bg-white border border-gray-200 rounded-xl px-4 py-3"
          >
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${CATEGORY_COLORS[expense.category]}`}>
              {expense.category}
            </span>
            <span className="flex-1 text-sm text-gray-700">{expense.note || '—'}</span>
            <span className="text-sm font-semibold text-gray-900">${Number(expense.amount).toFixed(2)}</span>
            <span className="text-xs text-gray-400">{expense.expense_date}</span>
          </div>
        ))}
      </div>

      {expenses.length === 0 && (
        <div className="text-center py-16 text-gray-400 text-sm">
          No expenses this month. Log one above or tell the AI chatbot.
        </div>
      )}
    </div>
  )
}