'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  MessageSquare, CheckSquare, Activity,
  DollarSign, LogOut, Zap
} from 'lucide-react'

const links = [
  { href: '/dashboard', icon: MessageSquare, label: 'AI Chat' },
  { href: '/dashboard/tasks', icon: CheckSquare, label: 'Tasks' },
  { href: '/dashboard/habits', icon: Activity, label: 'Habits' },
  { href: '/dashboard/budget', icon: DollarSign, label: 'Budget' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="border-b border-slate-200 bg-white md:fixed md:left-0 md:top-0 md:h-screen md:w-56 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between px-4 py-4 md:px-5 md:py-5 md:border-b md:border-slate-100">
        <div className="flex items-center gap-2">
          <Zap size={20} className="text-blue-600" />
          <span className="font-semibold text-slate-900">SmartLife OS</span>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 md:hidden"
        >
          <LogOut size={14} />
          Log out
        </button>
      </div>

      <nav className="flex gap-2 overflow-x-auto p-3 md:flex-col md:space-y-1 md:overflow-visible">
        {links.map(({ href, icon: Icon, label }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition md:w-full ${
                active
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="hidden p-3 md:block md:border-t md:border-slate-100">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
        >
          <LogOut size={18} />
          Log out
        </button>
      </div>
    </aside>
  )
}