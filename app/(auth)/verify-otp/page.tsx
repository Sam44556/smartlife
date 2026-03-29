'use client'
import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function VerifyOTPPage() {
  const [loading, setLoading] = useState(false)
  const supabase = createClient()
  const searchParams = useSearchParams()
  const email = searchParams.get('email') || ''

  async function handleResend() {
    setLoading(true)
    await supabase.auth.resend({ type: 'signup', email })
    setLoading(false)
    alert('New verification link sent!')
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Check your email</h1>
        <p className="mt-2 text-sm text-slate-500">
          We sent a verification link to <span className="font-medium text-slate-700">{email}</span>.
          Open your inbox and click the link to complete registration.
        </p>

        <p className="mt-5 text-sm text-slate-500">
          Did not get the email?{' '}
          <button onClick={handleResend} className="font-medium text-blue-600 hover:text-blue-700" disabled={loading}>
            {loading ? 'Sending...' : 'Resend verification link'}
          </button>
        </p>

        <Link href="/login" className="mt-6 inline-block text-sm font-medium text-blue-600 hover:text-blue-700">
          Back to login
        </Link>
      </div>
    </div>
  )
}
