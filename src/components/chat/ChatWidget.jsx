import React, { useState, useEffect } from 'react'
import { MessageCircle, X } from 'lucide-react'
import { ChatWindow } from './ChatWindow'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../services/supabase'

export const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const { user } = useAuth()

  useEffect(() => {
    if (user && !isOpen) {
      checkUnreadMessages()
    }
  }, [user, isOpen])

  useEffect(() => {
    if (user && !isOpen) {
      const channel = supabase
        .channel(`widget-${user.id}`)
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages'
        }, (payload) => {
          if (payload.new.sender_id !== user.id) {
            setUnreadCount(prev => prev + 1)
          }
        })
        .subscribe()

      return () => {
        supabase.removeChannel(channel)
      }
    }
  }, [user, isOpen])

  const checkUnreadMessages = async () => {
    try {
      const { data: adminProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('is_admin', true)
        .single()

      if (!adminProfile) return

      const { data: rooms } = await supabase
        .from('chat_rooms')
        .select('id')
        .or(`and(user1_id.eq.${user.id},user2_id.eq.${adminProfile.id}),and(user1_id.eq.${adminProfile.id},user2_id.eq.${user.id})`)

      if (!rooms || rooms.length === 0) return

      const roomId = rooms[0].id
      const lastSeen = localStorage.getItem(`lastSeenMessage_${roomId}`)

      const { data: messages } = await supabase
        .from('chat_messages')
        .select('id, created_at')
        .eq('room_id', roomId)
        .neq('sender_id', user.id)
        .order('created_at', { ascending: false })

      if (!messages || messages.length === 0) return

      if (!lastSeen) {
        setUnreadCount(messages.length)
      } else {
        const unseenMessages = messages.filter(m => m.created_at > lastSeen)
        setUnreadCount(unseenMessages.length)
      }
    } catch (error) {
      console.error('Error checking unread:', error)
    }
  }

  const handleOpen = () => {
    setIsOpen(true)
    setUnreadCount(0)
  }

  const handleClose = async () => {
    setIsOpen(false)

    if (user) {
      try {
        const { data: adminProfile } = await supabase
          .from('profiles')
          .select('id')
          .eq('is_admin', true)
          .single()

        if (!adminProfile) return

        const { data: rooms } = await supabase
          .from('chat_rooms')
          .select('id')
          .or(`and(user1_id.eq.${user.id},user2_id.eq.${adminProfile.id}),and(user1_id.eq.${adminProfile.id},user2_id.eq.${user.id})`)

        if (rooms && rooms.length > 0) {
          const now = new Date().toISOString()
          localStorage.setItem(`lastSeenMessage_${rooms[0].id}`, now)
        }
      } catch (error) {
        console.error('Error marking as seen:', error)
      }
    }
  }

  return (
    <>
      {/* Chat Button */}
      <button
        onClick={isOpen ? handleClose : handleOpen}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full shadow-2xl flex items-center justify-center text-white hover:scale-110 transition-transform"
        style={{ zIndex: 9999, position: 'fixed' }}
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <>
            <MessageCircle className="w-6 h-6" />
            {user && unreadCount > 0 && (
              <span style={{
                position: 'absolute',
                top: -4,
                right: -4,
                width: 24,
                height: 24,
                backgroundColor: '#ef4444',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: 12,
                fontWeight: 'bold',
                border: '2px solid white',
                animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
              }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </>
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-[500px] z-50 animate-scale-in">
          <ChatWindow onClose={handleClose} />
        </div>
      )}
    </>
  )
}