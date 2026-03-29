import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

const quickStats = [
  { value: '40K+', label: 'Daily planning actions' },
  { value: '99.9%', label: 'Sync reliability' },
  { value: '3 in 1', label: 'Tasks, habits, budget' },
]

const features = [
  {
    title: 'One simple AI chat',
    desc: 'Add tasks, log habits, and track expenses with natural language in one place.',
  },
  {
    title: 'Daily focus view',
    desc: 'See only what matters today with clean priorities and zero clutter.',
  },
  {
    title: 'Habit consistency',
    desc: 'Build streaks with smart reminders and progress tracking that stays motivating.',
  },
  {
    title: 'Instant budget logging',
    desc: 'Capture spending quickly and get clear monthly limits by category.',
  },
  {
    title: 'Weekly AI summary',
    desc: 'Get a clear recap of wins, misses, and practical next actions.',
  },
  {
    title: 'Works everywhere',
    desc: 'Use SmartLife OS on desktop and mobile with fast realtime updates.',
  },
]

const testimonials = [
  {
    quote: 'Clean UI, faster planning, less stress. This is the first productivity app I stuck with.',
    name: 'Maya T.',
  },
  {
    quote: 'I replaced three apps with SmartLife. My daily planning now takes under 10 minutes.',
    name: 'Jon K.',
  },
  {
    quote: 'The AI understands plain language and just does the setup for me. Huge time saver.',
    name: 'Rina P.',
  },
]

export default async function LandingPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) redirect('/dashboard')

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="sticky top-0 z-30 border-b border-blue-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white">
              SL
            </div>
            <span className="text-base font-semibold tracking-tight">SmartLife OS</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-5 pb-16 pt-16 md:grid-cols-2 md:items-center md:px-8 md:pb-24 md:pt-24">
          <div>
            <span className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              AI Productivity Workspace
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              Modern planning for
              <span className="text-blue-600"> your real life</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              SmartLife OS combines tasks, habits, and budgeting in one clean dashboard.
              Capture quickly, plan clearly, and stay consistent every day.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Start free
              </Link>
              <Link
                href="/login"
                className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                I have an account
              </Link>
            </div>
            <p className="mt-3 text-xs text-slate-500">No credit card required.</p>
          </div>

          <div className="soft-card rounded-2xl p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
              <span className="rounded-full bg-blue-50 px-2.5 py-1 font-semibold text-blue-700">Live AI</span>
              <span>Sample flow</span>
            </div>

            <div className="space-y-3 text-sm">
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-blue-600 px-4 py-3 text-white">
                Add "Pay internet bill" tomorrow, log my workout, and set food budget to $15.
              </div>
              <div className="max-w-[88%] rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 text-slate-700">
                Done. Task added for tomorrow, workout habit checked, and daily food budget updated to $15.
              </div>
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-blue-600 px-4 py-3 text-white">
                I spent $8 on lunch.
              </div>
              <div className="max-w-[88%] rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 text-slate-700">
                Logged in Food. You have $7 left for today.
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-blue-100 bg-blue-50/40 py-10">
          <div className="mx-auto grid max-w-6xl gap-4 px-5 sm:grid-cols-3 md:px-8">
            {quickStats.map((item) => (
              <div key={item.label} className="rounded-xl border border-blue-100 bg-white px-4 py-5 text-center">
                <p className="text-2xl font-bold text-blue-700">{item.value}</p>
                <p className="mt-1 text-xs uppercase tracking-wide text-slate-500">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Everything in one clean workspace</h2>
            <p className="mt-3 text-slate-600">
              Inspired by top productivity tools, simplified for clarity and speed.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <article key={feature.title} className="soft-card rounded-xl p-5">
                <h3 className="text-base font-semibold text-slate-900">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{feature.desc}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-slate-50 py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <div className="mb-8 text-center">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">People love how simple it feels</h2>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {testimonials.map((item) => (
                <article key={item.name} className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-sm leading-relaxed text-slate-700">"{item.quote}"</p>
                  <p className="mt-4 text-sm font-semibold text-slate-900">{item.name}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16 text-center md:px-8 md:py-20">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Ready for a calmer, sharper workflow?</h2>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            Start with SmartLife OS today and manage tasks, habits, and money with one modern AI assistant.
          </p>
          <Link
            href="/signup"
            className="mt-8 inline-block rounded-xl bg-blue-600 px-7 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Create free account
          </Link>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-7 text-xs text-slate-500 md:flex-row md:px-8">
          <p>© {new Date().getFullYear()} SmartLife OS</p>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:text-slate-900">
              Log in
            </Link>
            <Link href="/signup" className="hover:text-slate-900">
              Sign up
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
