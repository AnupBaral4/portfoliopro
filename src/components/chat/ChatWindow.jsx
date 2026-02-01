import React, { useState, useEffect, useRef } from 'react'
import { X, RefreshCw } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Card } from '../ui/Card'
import { MessageList } from './MessageList'
import { MessageInput } from './MessageInput'
import { supabase } from '../../services/supabase'

export const ChatWindow = ({ onClose }) => {
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [roomId, setRoomId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const channelRef = useRef(null)

  useEffect(() => {
    if (user) {
      initChat()
    }

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
      }
    }
  }, [user])

  const initChat = async () => {
    if (!user) return

    try {
      setLoading(true)
      setError(null)

      // Get admin user
      const { data: adminProfile, error: adminError } = await supabase
        .from('profiles')
        .select('id')
        .eq('is_admin', true)
        .single()

      if (adminError || !adminProfile) {
        console.error('Admin error:', adminError)
        setError('Admin not available')
        setLoading(false)
        return
      }

      const adminUserId = adminProfile.id

      // Try to find existing room
      let { data: existingRooms } = await supabase
        .from('chat_rooms')
        .select('*')
        .or(`and(user1_id.eq.${user.id},user2_id.eq.${adminUserId}),and(user1_id.eq.${adminUserId},user2_id.eq.${user.id})`)

      let room = existingRooms && existingRooms.length > 0 ? existingRooms[0] : null

      // Create room if doesn't exist
      if (!room) {
        const { data: newRoom, error: createError } = await supabase
          .from('chat_rooms')
          .insert({ user1_id: user.id, user2_id: adminUserId })
          .select()
          .single()

        if (createError) {
          // If duplicate, try to fetch again
          if (createError.code === '23505') {
            const { data: retryRooms } = await supabase
              .from('chat_rooms')
              .select('*')
              .or(`and(user1_id.eq.${user.id},user2_id.eq.${adminUserId}),and(user1_id.eq.${adminUserId},user2_id.eq.${user.id})`)
            
            room = retryRooms && retryRooms.length > 0 ? retryRooms[0] : null
          }
        } else {
          room = newRoom
        }
      }

      if (!room) {
        setError('Unable to create chat room')
        setLoading(false)
        return
      }

      setRoomId(room.id)

      // Load ALL messages from this room
      await loadMessages(room.id)

      // Subscribe to new messages
      subscribeToMessages(room.id)

      setLoading(false)
    } catch (err) {
      console.error('Chat init error:', err)
      setError('Failed to initialize chat')
      setLoading(false)
    }
  }

  const loadMessages = async (roomId) => {
  try {
    const { data: messagesData, error: messagesError } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true })

    if (messagesError) {
      console.error('Error loading messages:', messagesError)
      return
    }

    // Fetch sender profiles for each message
    const messagesWithSenders = await Promise.all(
      (messagesData || []).map(async (msg) => {
        const { data: sender } = await supabase
          .from('profiles')
          .select('full_name, avatar_url')
          .eq('id', msg.sender_id)
          .single()

        return {
          ...msg,
          sender: sender || { full_name: 'Unknown', avatar_url: null }
        }
      })
    )

    console.log('Loaded messages:', messagesWithSenders)
    setMessages(messagesWithSenders)
  } catch (error) {
    console.error('Error in loadMessages:', error)
  }
}

  const subscribeToMessages = (roomId) => {
    // Remove old subscription if exists
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current)
    }

    const channel = supabase
      .channel(`room-${roomId}-${Date.now()}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `room_id=eq.${roomId}`
      }, async (payload) => {
        console.log('New message received:', payload)
        
        // Fetch sender profile
        const { data: senderProfile } = await supabase
          .from('profiles')
          .select('full_name, avatar_url')
          .eq('id', payload.new.sender_id)
          .single()
        
        const newMessage = {
          ...payload.new,
          sender: senderProfile
        }

        setMessages(prev => {
          // Avoid duplicates
          if (prev.some(m => m.id === newMessage.id)) {
            return prev
          }
          return [...prev, newMessage]
        })
      })
      .subscribe((status) => {
        console.log('Subscription status:', status)
      })

    channelRef.current = channel
  }

  if (!user) {
    return null
  }

  return (
    <Card className="h-full flex flex-col overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-gradient-to-r from-cyan-500 to-blue-600">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
            <span className="text-white font-bold">💬</span>
          </div>
          <div>
            <h3 className="font-bold text-white">Chat Support</h3>
            <p className="text-xs text-white/80">We're here to help!</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!loading && !error && (
            <button
              onClick={() => roomId && loadMessages(roomId)}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              title="Refresh messages"
            >
              <RefreshCw className="w-4 h-4 text-white" />
            </button>
          )}
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-hidden bg-slate-50">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-slate-600 text-sm">Connecting...</p>
            </div>
          </div>
        ) : error ? (
          <div className="h-full flex items-center justify-center p-4">
            <div className="text-center">
              <p className="text-red-600 mb-3">⚠️ {error}</p>
              <button 
                onClick={initChat}
                className="px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        ) : (
          <MessageList messages={messages} currentUserId={user?.id} />
        )}
      </div>

      {/* Input */}
      {!error && roomId && (
        <div className="p-4 border-t border-slate-200 bg-white">
          <MessageInput roomId={roomId} userId={user?.id} />
        </div>
      )}
    </Card>
  )
}