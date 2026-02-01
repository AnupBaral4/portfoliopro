import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Check your .env file!')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Auth helpers
export const auth = {
  signUp: async (email, password, fullName) => {
    return await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } }
    })
  },
  
  signIn: async (email, password) => {
    return await supabase.auth.signInWithPassword({ email, password })
  },
  
  signOut: async () => {
    return await supabase.auth.signOut()
  },
  
  getCurrentUser: async () => {
    const { data: { user } } = await supabase.auth.getUser()
    return user
  }
}

// Portfolio settings
export const getPortfolioSettings = async () => {
  const { data, error } = await supabase
    .from('portfolio_settings')
    .select('*')
    .limit(1)
    .single()
  return { data, error }
}

export const updatePortfolioSettings = async (updates) => {
  const { data: settings } = await getPortfolioSettings()
  const { data, error } = await supabase
    .from('portfolio_settings')
    .update(updates)
    .eq('id', settings.id)
    .select()
    .single()
  return { data, error }
}

// Products
export const getAllProducts = async () => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_published', true)
    .order('order_index')
  return { data, error }
}

export const getProductBySlug = async (slug) => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slug)
    .single()
  return { data, error }
}

export const createProduct = async (product) => {
  const { data, error } = await supabase
    .from('products')
    .insert(product)
    .select()
    .single()
  return { data, error }
}

export const updateProduct = async (id, updates) => {
  const { data, error } = await supabase
    .from('products')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  return { data, error }
}

export const deleteProduct = async (id) => {
  const { data, error } = await supabase
    .from('products')
    .delete()
    .eq('id', id)
  return { data, error }
}

// Messages
export const getAllMessages = async () => {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .order('created_at', { ascending: false })
  return { data, error }
}

export const createMessage = async (message) => {
  const { data, error } = await supabase
    .from('messages')
    .insert(message)
    .select()
    .single()
  return { data, error }
}

export const markMessageAsRead = async (id) => {
  const { data, error } = await supabase
    .from('messages')
    .update({ is_read: true })
    .eq('id', id)
  return { data, error }
}

// Chat
export const getOrCreateChatRoom = async (userId, adminId) => {
  // Try to find existing room
  let { data: room } = await supabase
    .from('chat_rooms')
    .select('*')
    .or(`and(user1_id.eq.${userId},user2_id.eq.${adminId}),and(user1_id.eq.${adminId},user2_id.eq.${userId})`)
    .single()
  
  // Create if doesn't exist
  if (!room) {
    const { data: newRoom } = await supabase
      .from('chat_rooms')
      .insert({ user1_id: userId, user2_id: adminId })
      .select()
      .single()
    room = newRoom
  }
  
  return room
}

export const getChatMessages = async (roomId) => {
  const { data, error } = await supabase
    .from('chat_messages')
    .select('*, sender:profiles(full_name, avatar_url)')
    .eq('room_id', roomId)
    .order('created_at', { ascending: true })
  return { data, error }
}

export const sendChatMessage = async (roomId, senderId, message) => {
  const { data, error } = await supabase
    .from('chat_messages')
    .insert({ room_id: roomId, sender_id: senderId, message })
    .select()
    .single()
  
  // Update room's last message
  await supabase
    .from('chat_rooms')
    .update({ 
      last_message: message, 
      last_message_at: new Date().toISOString() 
    })
    .eq('id', roomId)
  
  return { data, error }
}

export const subscribeToChatMessages = (roomId, callback) => {
  return supabase
    .channel(`room-${roomId}`)
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'chat_messages',
      filter: `room_id=eq.${roomId}`
    }, callback)
    .subscribe()
}