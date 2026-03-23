'use client'
import { createClient } from '@/lib/supabase/client'
import { useState }from 'react'
import { useSearchParams } from 'next/navigation'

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
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-2xl border border-gray-200 w-full max-w-md text-center">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Check your email</h1>
        <p className="text-gray-500 text-sm mb-6">
          We've sent a verification link to <span className="font-medium text-gray-700">{email}</span>. Please check your inbox and click the link to complete your registration.
        </p>

        <p className="text-center text-sm text-gray-500 mt-4">
          Didn't get the email?{' '}
          <button onClick={handleResend} className="text-blue-600 hover:underline" disabled={loading}>
            {loading ? 'Sending...' : 'Resend verification link'}
          </button>
        </p>
      </div>
    </div>
  )
}