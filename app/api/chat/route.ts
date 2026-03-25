import { createClient } from '@/lib/supabase/server'
import { askGemini } from '@/lib/ai'
import { dispatch } from '@/lib/actions'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const supabase = await createClient()

    // 1. Verify auth
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { message } = await req.json()
    if (!message?.trim()) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    // 2. Load last 20 messages for context
    const { data: history } = await supabase
      .from('chat_messages')
      .select('role, content')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20)

    const recentHistory = (history ?? []).reverse()

    // 3. Call Gemini
    const aiResult = await askGemini(message, recentHistory)

    // 4. Dispatch action to database
    await dispatch(aiResult, user.id)

    // 5. Save both messages to chat history
    await supabase.from('chat_messages').insert([
      { user_id: user.id, role: 'user', content: message },
      { user_id: user.id, role: 'assistant', content: aiResult.reply },
    ])

    return NextResponse.json({
      reply: aiResult.reply,
      action: aiResult.action,
    })
  } catch (error) {
    console.error('Chat error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}