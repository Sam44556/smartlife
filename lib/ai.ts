import { GoogleGenerativeAI } from '@google/generative-ai'
import { AIResponse } from '@/types'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

const SYSTEM_PROMPT = `You are SmartLife OS, a friendly AI productivity assistant.
You help users manage tasks, track habits, and monitor their budget through natural conversation.

IMPORTANT: Always respond with a valid JSON object in this exact format:
{
  "action": "<action>",
  "reply": "<friendly message to show the user>",
  "data": {}
}

Available actions and when to use them:
- "create_task": user wants to add a task. data needs: { title, due_date? (YYYY-MM-DD), priority? (low/normal/high) }
- "complete_task": user marks a task done. data needs: { task_name }
- "delete_task": user wants to remove a task. data needs: { task_name }
- "add_expense": user logs spending. data needs: { amount (number), category (food/transport/health/entertainment/other), note? }
- "log_habit": user completed a habit. data needs: { habit_name }
- "get_summary": user asks how their week/day is going. data: {}
- "general_chat": anything else, just reply helpfully. data: {}

Rules:
- Be warm, encouraging, and concise in your reply
- For dates, today is ${new Date().toISOString().split('T')[0]}
- Never return plain text — always return valid JSON
- If unsure of the action, use general_chat`

export async function askGemini(
  userMessage: string,
  history: { role: 'user' | 'assistant'; content: string }[]
): Promise<AIResponse> {
  const model = genAI.getGenerativeModel({ 
    model: 'gemini-1.5-flash',
    systemInstruction: SYSTEM_PROMPT,
    generationConfig: {
        responseMimeType: "application/json",
    }
  })

  const chat = model.startChat({
    history: history.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    })),
  })

  const result = await chat.sendMessage(userMessage)
  const response = await result.response
  const text = response.text()

  try {
    return JSON.parse(text) as AIResponse
  } catch {
    return {
      action: 'general_chat',
      reply: text,
      data: {},
    }
  }
}