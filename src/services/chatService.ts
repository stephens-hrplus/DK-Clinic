import { supabase, isDevelopmentMode } from '../lib/supabase'
import type { Database } from '../lib/supabase'
import { v4 as uuidv4 } from 'uuid'

export type ChatConversation = Database['public']['Tables']['chat_conversations']['Row']
export type NewChatConversation = Database['public']['Tables']['chat_conversations']['Insert']
export type ChatConversationUpdate = Database['public']['Tables']['chat_conversations']['Update']

export type ChatMessage = Database['public']['Tables']['chat_messages']['Row']
export type NewChatMessage = Database['public']['Tables']['chat_messages']['Insert']
export type ChatMessageUpdate = Database['public']['Tables']['chat_messages']['Update']

// Mock data for development mode
const defaultMockConversations: ChatConversation[] = [
  {
    id: '1',
    title: 'Welcome Chat',
    conversation_type: 'general',
    status: 'active',
    participant_name: 'Clinic Staff',
    participant_email: 'staff@dkclinic.com',
    context_data: { welcome: true },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    last_message_at: new Date().toISOString()
  }
]

const defaultMockMessages: ChatMessage[] = [
  {
    id: '1',
    conversation_id: '1',
    message_type: 'system',
    content: 'Welcome to DK Clinic AI Assistant! I can help you with appointments, patient information, and doctor schedules. How can I assist you today?',
    sender_type: 'ai',
    sender_name: 'DK Clinic Assistant',
    metadata: {},
    ai_processing_data: {},
    is_deleted: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
]

// Get conversations from localStorage or use defaults
const getMockConversations = (): ChatConversation[] => {
  if (typeof window === 'undefined') return defaultMockConversations
  const stored = localStorage.getItem('dk-clinic-conversations')
  return stored ? JSON.parse(stored) : defaultMockConversations
}

// Save conversations to localStorage
const saveMockConversations = (conversations: ChatConversation[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('dk-clinic-conversations', JSON.stringify(conversations))
  }
}

// Get messages from localStorage or use defaults
const getMockMessages = (): ChatMessage[] => {
  if (typeof window === 'undefined') return defaultMockMessages
  const stored = localStorage.getItem('dk-clinic-messages')
  return stored ? JSON.parse(stored) : defaultMockMessages
}

// Save messages to localStorage
const saveMockMessages = (messages: ChatMessage[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('dk-clinic-messages', JSON.stringify(messages))
  }
}

export const chatService = {
  /**
   * Get all conversations
   */
  async getAllConversations(): Promise<ChatConversation[]> {
    try {
      if (isDevelopmentMode) {
        await new Promise(resolve => setTimeout(resolve, 300))
        return getMockConversations()
      }
      
      if (!supabase) throw new Error('Supabase not configured')
      
      const { data, error } = await supabase
        .from('chat_conversations')
        .select('*')
        .order('last_message_at', { ascending: false })
      
      if (error) {
        console.error('Error fetching conversations:', error)
        throw new Error(`Failed to fetch conversations: ${error.message}`)
      }
      
      return data || []
    } catch (error) {
      console.error('Error fetching conversations:', error)
      return getMockConversations()
    }
  },

  /**
   * Get a conversation by ID
   */
  async getConversationById(id: string): Promise<ChatConversation | null> {
    try {
      if (isDevelopmentMode) {
        await new Promise(resolve => setTimeout(resolve, 200))
        const conversations = getMockConversations()
        return conversations.find(c => c.id === id) || null
      }
      
      if (!supabase) throw new Error('Supabase not configured')
      
      const { data, error } = await supabase
        .from('chat_conversations')
        .select('*')
        .eq('id', id)
        .single()
      
      if (error) {
        if (error.code === 'PGRST116') {
          return null
        }
        console.error('Error fetching conversation:', error)
        throw new Error(`Failed to fetch conversation: ${error.message}`)
      }
      
      return data
    } catch (error) {
      console.error('Error fetching conversation:', error)
      const conversations = getMockConversations()
      return conversations.find(c => c.id === id) || null
    }
  },

  /**
   * Create a new conversation
   */
  async createConversation(conversation: Omit<NewChatConversation, 'id' | 'created_at' | 'updated_at' | 'last_message_at'>): Promise<ChatConversation> {
    try {
      if (isDevelopmentMode) {
        await new Promise(resolve => setTimeout(resolve, 400))
        const conversations = getMockConversations()
        const newConversation: ChatConversation = {
          id: uuidv4(),
          title: conversation.title || 'New Chat',
          conversation_type: conversation.conversation_type || 'general',
          status: conversation.status || 'active',
          participant_name: conversation.participant_name || null,
          participant_email: conversation.participant_email || null,
          context_data: conversation.context_data || {},
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          last_message_at: new Date().toISOString()
        }
        conversations.unshift(newConversation)
        saveMockConversations(conversations)
        return newConversation
      }
      
      if (!supabase) throw new Error('Supabase not configured')
      
      const { data, error } = await supabase
        .from('chat_conversations')
        .insert(conversation)
        .select()
        .single()
      
      if (error) {
        console.error('Error creating conversation:', error)
        throw new Error(`Failed to create conversation: ${error.message}`)
      }
      
      return data
    } catch (error) {
      console.error('Error creating conversation:', error)
      throw error
    }
  },

  /**
   * Update a conversation
   */
  async updateConversation(id: string, updates: ChatConversationUpdate): Promise<ChatConversation | null> {
    try {
      if (isDevelopmentMode) {
        await new Promise(resolve => setTimeout(resolve, 300))
        const conversations = getMockConversations()
        const index = conversations.findIndex(c => c.id === id)
        if (index === -1) return null
        
        conversations[index] = {
          ...conversations[index],
          ...updates,
          updated_at: new Date().toISOString()
        }
        saveMockConversations(conversations)
        return conversations[index]
      }
      
      if (!supabase) throw new Error('Supabase not configured')
      
      const { data, error } = await supabase
        .from('chat_conversations')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      
      if (error) {
        console.error('Error updating conversation:', error)
        throw new Error(`Failed to update conversation: ${error.message}`)
      }
      
      return data
    } catch (error) {
      console.error('Error updating conversation:', error)
      return null
    }
  },

  /**
   * Get messages for a conversation
   */
  async getMessagesByConversationId(conversationId: string): Promise<ChatMessage[]> {
    try {
      if (isDevelopmentMode) {
        await new Promise(resolve => setTimeout(resolve, 250))
        const messages = getMockMessages()
        return messages.filter(m => m.conversation_id === conversationId && !m.is_deleted)
      }
      
      if (!supabase) throw new Error('Supabase not configured')
      
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .eq('is_deleted', false)
        .order('created_at', { ascending: true })
      
      if (error) {
        console.error('Error fetching messages:', error)
        throw new Error(`Failed to fetch messages: ${error.message}`)
      }
      
      return data || []
    } catch (error) {
      console.error('Error fetching messages:', error)
      const messages = getMockMessages()
      return messages.filter(m => m.conversation_id === conversationId && !m.is_deleted)
    }
  },

  /**
   * Create a new message
   */
  async createMessage(message: Omit<NewChatMessage, 'id' | 'created_at' | 'updated_at'>): Promise<ChatMessage> {
    try {
      if (isDevelopmentMode) {
        await new Promise(resolve => setTimeout(resolve, 350))
        const messages = getMockMessages()
        const newMessage: ChatMessage = {
          id: uuidv4(),
          conversation_id: message.conversation_id,
          message_type: message.message_type || 'text',
          content: message.content,
          sender_type: message.sender_type,
          sender_name: message.sender_name || 'User',
          metadata: message.metadata || {},
          ai_processing_data: message.ai_processing_data || {},
          is_deleted: message.is_deleted || false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
        messages.push(newMessage)
        saveMockMessages(messages)
        
        // Update conversation last message time
        const conversations = getMockConversations()
        const convIndex = conversations.findIndex(c => c.id === message.conversation_id)
        if (convIndex !== -1) {
          conversations[convIndex].last_message_at = newMessage.created_at
          saveMockConversations(conversations)
        }
        
        return newMessage
      }
      
      if (!supabase) throw new Error('Supabase not configured')
      
      const { data, error } = await supabase
        .from('chat_messages')
        .insert(message)
        .select()
        .single()
      
      if (error) {
        console.error('Error creating message:', error)
        throw new Error(`Failed to create message: ${error.message}`)
      }
      
      return data
    } catch (error) {
      console.error('Error creating message:', error)
      throw error
    }
  },

  /**
   * Delete a message (soft delete)
   */
  async deleteMessage(id: string): Promise<boolean> {
    try {
      if (isDevelopmentMode) {
        await new Promise(resolve => setTimeout(resolve, 200))
        const messages = getMockMessages()
        const index = messages.findIndex(m => m.id === id)
        if (index === -1) return false
        
        messages[index].is_deleted = true
        messages[index].updated_at = new Date().toISOString()
        saveMockMessages(messages)
        return true
      }
      
      if (!supabase) throw new Error('Supabase not configured')
      
      const { error } = await supabase
        .from('chat_messages')
        .update({ is_deleted: true })
        .eq('id', id)
      
      if (error) {
        console.error('Error deleting message:', error)
        throw new Error(`Failed to delete message: ${error.message}`)
      }
      
      return true
    } catch (error) {
      console.error('Error deleting message:', error)
      return false
    }
  }
}