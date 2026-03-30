import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/Sidebar'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50">
      <Sidebar />
      <main className="w-full min-w-0 px-4 py-5 md:ml-56 md:w-[calc(100%-14rem)] md:px-8 md:py-8">
        {children}
      </main>
    </div>
  )
}