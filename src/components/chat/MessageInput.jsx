import React, { useState } from 'react'
import { Send } from 'lucide-react'
import { sendChatMessage } from '../../services/supabase'

export const MessageInput = ({ roomId, userId }) => {
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!message.trim() || !roomId || !userId) return

    setSending(true)
    await sendChatMessage(roomId, userId, message.trim())
    setMessage('')
    setSending(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type a message..."
        className="flex-1 px-4 py-2 border-2 border-slate-200 rounded-xl focus:border-cyan-500 focus:outline-none"
        disabled={sending}
      />
      <button
        type="submit"
        disabled={sending || !message.trim()}
        className="p-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
      >
        <Send className="w-5 h-5" />
      </button>
    </form>
  )
}