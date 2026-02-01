import React from 'react'

export const MessageList = ({ messages, currentUserId }) => {
  return (
    <div className="flex flex-col-reverse overflow-y-auto p-4 space-y-3 space-y-reverse">
      {messages && messages.length > 0 ? (
        messages.map((message, index) => (
          <div
            key={message.id || index}
            className={`flex ${message.sender_id === currentUserId ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs px-4 py-2 rounded-lg ${
                message.sender_id === currentUserId
                  ? 'bg-cyan-500 text-white rounded-br-none'
                  : 'bg-slate-200 text-slate-900 rounded-bl-none'
              }`}
            >
              <p className="text-sm break-words">{message.message}</p>
              <p className={`text-xs mt-1 ${
                message.sender_id === currentUserId ? 'text-cyan-100' : 'text-slate-600'
              }`}>
                {new Date(message.created_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
          </div>
        ))
      ) : (
        <div className="flex items-center justify-center h-full text-slate-500">
          <p>No messages yet. Start a conversation!</p>
        </div>
      )}
    </div>
  )
}