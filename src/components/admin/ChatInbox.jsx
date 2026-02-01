import React, { useState, useEffect, useRef } from 'react'
import { MessageCircle, User, RefreshCw } from 'lucide-react'
import { Card } from '../ui/Card'
import { supabase } from '../../services/supabase'
import { MessageList } from '../chat/MessageList'
import { MessageInput } from '../chat/MessageInput'

export const ChatInbox = () => {
  const [chatRooms, setChatRooms] = useState([])
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentUserId, setCurrentUserId] = useState(null)
  const [refreshing, setRefreshing] = useState(false)
  const channelRef = useRef(null)

  useEffect(() => {
    fetchChatRooms()
    getCurrentUser()

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (selectedRoom) {
      loadMessages(selectedRoom.id)
      subscribeToMessages(selectedRoom.id)
    }

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
      }
    }
  }, [selectedRoom])

  const getCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    setCurrentUserId(user?.id)
  }

  const fetchChatRooms = async () => {
    try {
      setRefreshing(true)
      
      // First get all chat rooms
      const { data: rooms, error } = await supabase
        .from('chat_rooms')
        .select('*')
        .order('last_message_at', { ascending: false, nullsFirst: false })

      if (error) {
        console.error('Error fetching rooms:', error)
        throw error
      }

      console.log('Raw rooms:', rooms)

      // Then fetch user profiles separately
      const roomsWithProfiles = await Promise.all(
        (rooms || []).map(async (room) => {
          const { data: user1, error: user1Error } = await supabase
            .from('profiles')
            .select('id, full_name, email, avatar_url')
            .eq('id', room.user1_id)
            .single()

          const { data: user2, error: user2Error } = await supabase
            .from('profiles')
            .select('id, full_name, email, avatar_url')
            .eq('id', room.user2_id)
            .single()

          if (user1Error) console.error('Error fetching user1:', user1Error)
          if (user2Error) console.error('Error fetching user2:', user2Error)

          return {
            ...room,
            user1: user1 || { id: room.user1_id, full_name: 'Unknown User', email: 'unknown' },
            user2: user2 || { id: room.user2_id, full_name: 'Unknown User', email: 'unknown' }
          }
        })
      )

      console.log('Rooms with profiles:', roomsWithProfiles)
      setChatRooms(roomsWithProfiles)
      setLoading(false)
      setRefreshing(false)
    } catch (error) {
      console.error('Error fetching chat rooms:', error)
      setLoading(false)
      setRefreshing(false)
    }
  }

  const loadMessages = async (roomId) => {
    try {
      console.log('Loading messages for room:', roomId)
      
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('room_id', roomId)
        .order('created_at', { ascending: true })

      if (error) {
        console.error('Error loading messages:', error)
        throw error
      }

      console.log('Raw messages:', data)

      // Fetch sender profiles separately
      const messagesWithSenders = await Promise.all(
        (data || []).map(async (msg) => {
          const { data: sender, error: senderError } = await supabase
            .from('profiles')
            .select('full_name, avatar_url')
            .eq('id', msg.sender_id)
            .single()

          if (senderError) {
            console.error('Error fetching sender:', senderError)
          }

          return {
            ...msg,
            sender: sender || { full_name: 'Unknown', avatar_url: null }
          }
        })
      )

      console.log('Messages with senders:', messagesWithSenders)
      setMessages(messagesWithSenders)
    } catch (error) {
      console.error('Error loading messages:', error)
      setMessages([])
    }
  }

  const subscribeToMessages = (roomId) => {
    // Remove old subscription if exists
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current)
    }

    console.log('Subscribing to room:', roomId)

    const channel = supabase
      .channel(`admin-room-${roomId}-${Date.now()}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `room_id=eq.${roomId}`
      }, async (payload) => {
        console.log('New message received in admin:', payload)
        
        // Fetch sender profile
        const { data: senderProfile } = await supabase
          .from('profiles')
          .select('full_name, avatar_url')
          .eq('id', payload.new.sender_id)
          .single()
        
        const newMessage = {
          ...payload.new,
          sender: senderProfile || { full_name: 'Unknown', avatar_url: null }
        }

        setMessages(prev => {
          // Avoid duplicates
          if (prev.some(m => m.id === newMessage.id)) {
            return prev
          }
          return [...prev, newMessage]
        })
        
        // Refresh chat rooms list to update last message
        fetchChatRooms()
      })
      .subscribe((status) => {
        console.log('Admin subscription status:', status)
      })

    channelRef.current = channel
  }

  const getOtherUser = (room) => {
    if (!currentUserId) return null
    return room.user1?.id === currentUserId ? room.user2 : room.user1
  }

  const formatTime = (timestamp) => {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now - date
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-600">Loading conversations...</p>
        </div>
      </div>
    )
  }

  if (chatRooms.length === 0) {
    return (
      <Card className="p-12 text-center">
        <MessageCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-slate-900 mb-2">No Conversations Yet</h3>
        <p className="text-slate-600 mb-4">
          When users start chatting with you, their conversations will appear here.
        </p>
        <button
          onClick={fetchChatRooms}
          className="px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 transition-colors inline-flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </Card>
    )
  }

  return (
    <div className="grid lg:grid-cols-3 gap-6 h-[600px]">
      {/* Chat List */}
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-between">
          <h3 className="font-bold text-white">Conversations ({chatRooms.length})</h3>
          <button
            onClick={fetchChatRooms}
            disabled={refreshing}
            className="p-1.5 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
            title="Refresh conversations"
          >
            <RefreshCw className={`w-4 h-4 text-white ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
        <div className="overflow-y-auto h-[540px]">
          {chatRooms.map(room => {
            const otherUser = getOtherUser(room)
            if (!otherUser) return null

            return (
              <button
                key={room.id}
                onClick={() => setSelectedRoom(room)}
                className={`w-full p-4 border-b border-slate-200 hover:bg-slate-50 transition-colors text-left ${
                  selectedRoom?.id === room.id ? 'bg-cyan-50 border-l-4 border-l-cyan-500' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                    {otherUser.avatar_url ? (
                      <img 
                        src={otherUser.avatar_url} 
                        alt="" 
                        className="w-full h-full rounded-full object-cover" 
                      />
                    ) : (
                      <span className="text-white font-bold text-lg">
                        {otherUser.full_name ? otherUser.full_name[0].toUpperCase() : otherUser.email[0].toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-semibold text-slate-900 truncate">
                        {otherUser.full_name || otherUser.email}
                      </h4>
                      {room.last_message_at && (
                        <span className="text-xs text-slate-500">
                          {formatTime(room.last_message_at)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 truncate">
                      {room.last_message || 'No messages yet'}
                    </p>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </Card>

      {/* Chat Window */}
      <Card className="lg:col-span-2 overflow-hidden">
        {selectedRoom ? (
          <>
            <div className="p-4 border-b border-slate-200 bg-gradient-to-r from-cyan-500 to-blue-600">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                    {getOtherUser(selectedRoom)?.avatar_url ? (
                      <img 
                        src={getOtherUser(selectedRoom).avatar_url} 
                        alt="" 
                        className="w-full h-full rounded-full object-cover" 
                      />
                    ) : (
                      <User className="w-6 h-6 text-white" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-white">
                      {getOtherUser(selectedRoom)?.full_name || getOtherUser(selectedRoom)?.email}
                    </h3>
                    <p className="text-xs text-white/80">{getOtherUser(selectedRoom)?.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => loadMessages(selectedRoom.id)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  title="Refresh messages"
                >
                  <RefreshCw className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>
            <div className="h-[440px] overflow-hidden bg-slate-50">
              <MessageList messages={messages} currentUserId={currentUserId} />
            </div>
            <div className="p-4 border-t border-slate-200 bg-white">
              <MessageInput roomId={selectedRoom.id} userId={currentUserId} />
            </div>
          </>
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center text-slate-500">
              <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>Select a conversation to start chatting</p>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}