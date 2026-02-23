import { useMutation, useQueryClient } from '@tanstack/react-query'
import { aiService } from '../services/aiService'
import { chatKeys, useCreateMessage } from './useChat'
import { type ChatMessage } from '../services/chatService'

export interface AIProcessingState {
  isProcessing: boolean
  error: string | null
  lastProcessedMessage?: ChatMessage
}

/**
 * Hook to send message to AI and handle response
 */
export const useAIChat = (conversationId: string) => {
  const queryClient = useQueryClient()
  const createMessage = useCreateMessage()
  
  return useMutation({
    mutationFn: async ({
      message,
      conversationHistory = [],
      conversationContext = {}
    }: {
      message: string
      conversationHistory?: ChatMessage[]
      conversationContext?: Record<string, any>
    }) => {
      // First, create the user message
      const userMessage = await createMessage.mutateAsync({
        conversation_id: conversationId,
        content: message,
        sender_type: 'user',
        sender_name: 'User',
        message_type: 'text'
      })
      
      // Process the message with AI
      const aiResponse = await aiService.processMessage(
        message,
        conversationHistory,
        conversationContext
      )
      
      // Create the AI response message
      const aiMessage = await createMessage.mutateAsync({
        conversation_id: conversationId,
        content: aiResponse.reply,
        sender_type: 'ai',
        sender_name: 'DK Clinic Assistant',
        message_type: 'text',
        ai_processing_data: {
          model: aiResponse.model || 'unknown',
          processed_at: new Date().toISOString(),
          token_count: aiResponse.tokensUsed || aiResponse.reply.length,
          functions_used: aiResponse.functionsUsed
        }
      })
      
      return { userMessage, aiMessage }
    },
    onError: (error) => {
      console.error('AI chat error:', error)
      
      // Create error message
      createMessage.mutate({
        conversation_id: conversationId,
        content: 'I apologize, but I encountered an error while processing your message. Please try again.',
        sender_type: 'system',
        sender_name: 'System',
        message_type: 'error',
        metadata: {
          error: error instanceof Error ? error.message : 'Unknown error',
          timestamp: new Date().toISOString()
        }
      })
    }
  })
}

/**
 * Hook to check if AI service is available
 */
export const useAIAvailability = () => {
  return {
    isAvailable: aiService.isAvailable(),
    status: aiService.isAvailable() ? 'connected' : 'disconnected'
  }
}

/**
 * Hook to generate conversation title using AI
 */
export const useGenerateTitle = () => {
  return useMutation({
    mutationFn: (firstMessage: string) => aiService.generateConversationTitle(firstMessage),
    onError: (error) => {
      console.error('Title generation error:', error)
    }
  })
}

/**
 * Hook to execute AI functions directly (for testing or special cases)
 */
export const useAIFunction = () => {
  return useMutation({
    mutationFn: ({ functionName, args }: { functionName: string; args: any }) =>
      aiService.executeFunction(functionName, args),
    onError: (error) => {
      console.error('AI function execution error:', error)
    }
  })
}

/**
 * Custom hook for managing AI conversation state
 */
export const useAIConversation = (conversationId: string) => {
  const aiChat = useAIChat(conversationId)
  const generateTitle = useGenerateTitle()
  const { isAvailable } = useAIAvailability()
  
  const sendMessage = async (
    message: string,
    conversationHistory: ChatMessage[] = [],
    conversationContext: Record<string, any> = {}
  ) => {
    if (!isAvailable) {
      throw new Error('AI service is not available')
    }
    
    return aiChat.mutateAsync({
      message,
      conversationHistory,
      conversationContext
    })
  }
  
  const generateTitleFromMessage = async (firstMessage: string) => {
    if (!isAvailable) {
      return 'New Chat'
    }
    
    try {
      return await generateTitle.mutateAsync(firstMessage)
    } catch {
      return 'New Chat'
    }
  }
  
  return {
    sendMessage,
    generateTitleFromMessage,
    isProcessing: aiChat.isPending,
    error: aiChat.error,
    isAvailable,
    reset: aiChat.reset
  }
}