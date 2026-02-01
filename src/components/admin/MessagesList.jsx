import React from 'react'
import { Mail, Clock } from 'lucide-react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { markMessageAsRead } from '../../services/supabase'

export const MessagesList = ({ messages, onUpdate }) => {
  const handleMarkAsRead = async (id) => {
    await markMessageAsRead(id)
    onUpdate()
  }

  if (messages.length === 0) {
    return (
      <Card className="p-8 text-center">
        <Mail className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <p className="text-slate-600">No messages yet</p>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {messages.map(message => (
        <Card key={message.id} className={`p-6 ${!message.is_read ? 'border-l-4 border-cyan-500' : ''}`}>
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-lg">{message.name}</h3>
              <p className="text-sm text-slate-600">{message.email}</p>
            </div>
            <div className="flex items-center gap-2">
              {!message.is_read && (
                <span className="px-2 py-1 bg-cyan-100 text-cyan-700 text-xs font-bold rounded">
                  New
                </span>
              )}
              <div className="flex items-center gap-1 text-slate-500 text-sm">
                <Clock className="w-4 h-4" />
                {new Date(message.created_at).toLocaleDateString()}
              </div>
            </div>
          </div>

          {message.subject && (
            <p className="font-semibold text-slate-900 mb-2">Subject: {message.subject}</p>
          )}

          <p className="text-slate-600 mb-4">{message.message}</p>

          {!message.is_read && (
            <Button variant="outline" size="sm" onClick={() => handleMarkAsRead(message.id)}>
              Mark as Read
            </Button>
          )}
        </Card>
      ))}
    </div>
  )
}