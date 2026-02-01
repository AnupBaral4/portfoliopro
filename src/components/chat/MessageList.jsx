import React, { useEffect, useRef } from 'react'

export const MessageList = ({ messages, currentUserId }) => {
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  if (!messages || messages.length === 0) {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <p className="text-slate-500 text-center">No messages yet. Start the conversation!</p>
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto p-4 space-y-3">
      {messages.map((message, index) => {
        const isOwn = message.sender_id === currentUserId
        const senderName = message.sender?.full_name || 'Unknown'
        
        return (
          <div
            key={message.id || index}
            className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[75%] px-4 py-2 rounded-2xl ${
                isOwn
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-br-sm'
                  : 'bg-slate-100 text-slate-900 rounded-bl-sm'
              }`}
            >
              {!isOwn && senderName && (
                <p className="text-xs font-semibold mb-1 opacity-75">
                  {senderName}
                </p>
              )}
              <p className="text-sm whitespace-pre-wrap break-words">{message.message}</p>
              <p className={`text-xs mt-1 ${isOwn ? 'text-white/70' : 'text-slate-500'}`}>
                {new Date(message.created_at).toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </p>
            </div>
          </div>
        )
      })}
      <div ref={messagesEndRef} />
    </div>
  )
}