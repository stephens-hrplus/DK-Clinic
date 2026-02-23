import React, { useState, useRef, useEffect } from 'react'
import { XMarkIcon, ChatBubbleLeftIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline'
import { useConversations, useCreateConversation, useMessages } from '../hooks/useChat'
import { useAIConversation } from '../hooks/useAI'
import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'
import { chatConfig } from '../lib/supabase'

interface ChatWidgetProps {
  className?: string
}

const ChatWidget: React.FC<ChatWidgetProps> = ({ className = '' }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  const { data: conversations = [] } = useConversations()
  const { mutateAsync: createConversation } = useCreateConversation()
  const { data: messages = [] } = useMessages(currentConversationId || '')
  const { sendMessage, isProcessing, isAvailable, error } = useAIConversation(currentConversationId || '')

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Create or get active conversation
  const getOrCreateConversation = async () => {
    if (conversations.length > 0) {
      const activeConversation = conversations.find(conv => conv.status === 'active')
      if (activeConversation) {
        setCurrentConversationId(activeConversation.id)
        return activeConversation.id
      }
    }
    
    // Create new conversation
    const newConversation = await createConversation({
      title: 'New Chat',
      conversation_type: 'general',
      status: 'active',
      participant_name: 'Clinic Staff',
      participant_email: null,
      context_data: {}
    })
    
    setCurrentConversationId(newConversation.id)
    return newConversation.id
  }

  // Handle opening the chat
  const handleOpen = async () => {
    setIsOpen(true)
    if (!currentConversationId) {
      await getOrCreateConversation()
    }
  }

  // Handle sending a message
  const handleSendMessage = async (message: string) => {
    if (!currentConversationId) {
      await getOrCreateConversation()
    }

    if (currentConversationId) {
      try {
        await sendMessage(message, messages, {
          conversation_id: currentConversationId,
          clinic_context: 'general_assistance'
        })
      } catch (error) {
        console.error('Failed to send message:', error)
      }
    }
  }

  // Don't render if chat is disabled
  if (!chatConfig.enabled) {
    return null
  }

  return (
    <div className={`fixed bottom-6 right-6 z-50 ${className}`}>
      {/* Chat Toggle Button */}
      {!isOpen && (
        <button
          onClick={handleOpen}
          className="group relative flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full shadow-2xl hover:shadow-blue-500/50 transform hover:scale-110 transition-all duration-300 ring-2 ring-white/20 hover:ring-white/40"
          aria-label="Open Chat"
        >
          <ChatBubbleLeftIcon className="w-7 h-7 group-hover:scale-110 transition-transform duration-200" />
          {/* Pulse animation ring */}
          <div className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-20"></div>
          {/* Badge to show it's AI */}
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-green-400 to-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg">
            AI
          </div>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="w-96 h-[32rem] bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden backdrop-blur-sm chat-widget-enter" style={{ boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.5)' }}>
          {/* Chat Header */}
          <div className="bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 text-white p-5 flex items-center justify-between relative overflow-hidden">
            {/* Background pattern */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-transparent"></div>
            <div className="relative flex items-center space-x-3">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-xl flex items-center justify-center backdrop-blur-sm border border-white/30">
                <ChatBubbleLeftIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-white text-lg">DK Clinic Assistant</h3>
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${isAvailable ? 'bg-green-300 status-online' : 'bg-red-300'}`}></div>
                  <span className="text-xs text-blue-100">
                    {isAvailable ? 'AI Online' : 'AI Offline'}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="relative text-white hover:text-blue-100 transition-colors duration-200 p-2 hover:bg-white/10 rounded-lg"
              aria-label="Close Chat"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gradient-to-b from-gray-50 to-white chat-messages">
            {messages.length === 0 && (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <ChatBubbleLeftIcon className="w-8 h-8 text-blue-500" />
                </div>
                <h4 className="text-gray-800 font-medium mb-2">Welcome to DK Clinic!</h4>
                <p className="text-gray-500 text-sm leading-relaxed max-w-xs mx-auto">
                  I'm your AI assistant, ready to help you with appointments, patient information, and more. How can I assist you today?
                </p>
              </div>
            )}
            
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            
            {/* Typing indicator */}
            {isProcessing && (
              <div className="flex items-center space-x-2 text-gray-500 text-sm">
                <div className="bg-white rounded-2xl px-4 py-3 shadow-sm border border-gray-100">
                  <div className="flex space-x-2 items-center">
                    <div className="w-2 h-2 bg-blue-400 rounded-full typing-dot"></div>
                    <div className="w-2 h-2 bg-blue-400 rounded-full typing-dot"></div>
                    <div className="w-2 h-2 bg-blue-400 rounded-full typing-dot"></div>
                    <span className="text-xs text-gray-400 ml-2">AI is thinking...</span>
                  </div>
                </div>
              </div>
            )}
            
            {error && (
              <div className="text-center py-3">
                <div className="inline-flex items-center space-x-2 px-4 py-2 bg-red-50 border border-red-100 rounded-xl">
                  <ExclamationTriangleIcon className="w-4 h-4 text-red-500" />
                  <p className="text-red-600 text-xs font-medium">
                    {error instanceof Error ? error.message : 'Something went wrong. Please try again.'}
                  </p>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-100 bg-white backdrop-blur-sm">
            <ChatInput
              onSendMessage={handleSendMessage}
              disabled={isProcessing || !isAvailable}
              placeholder={isAvailable ? "Type your message..." : "AI Assistant is offline"}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default ChatWidget