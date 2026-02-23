import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  chatService, 
  type ChatConversation, 
  type NewChatConversation, 
  type ChatConversationUpdate,
  type ChatMessage,
  type NewChatMessage
} from '../services/chatService'

// Query keys for consistent cache management
export const chatKeys = {
  all: ['chat'] as const,
  conversations: () => [...chatKeys.all, 'conversations'] as const,
  conversationsList: (filters?: string) => [...chatKeys.conversations(), { filters }] as const,
  conversationDetails: () => [...chatKeys.all, 'conversation'] as const,
  conversationDetail: (id: string) => [...chatKeys.conversationDetails(), id] as const,
  messages: () => [...chatKeys.all, 'messages'] as const,
  messagesByConversation: (conversationId: string) => [...chatKeys.messages(), conversationId] as const,
}

/**
 * Hook to get all conversations
 */
export const useConversations = () => {
  return useQuery({
    queryKey: chatKeys.conversationsList(),
    queryFn: chatService.getAllConversations,
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

/**
 * Hook to get a single conversation by ID
 */
export const useConversation = (id: string) => {
  return useQuery({
    queryKey: chatKeys.conversationDetail(id),
    queryFn: () => chatService.getConversationById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

/**
 * Hook to get messages for a conversation
 */
export const useMessages = (conversationId: string) => {
  return useQuery({
    queryKey: chatKeys.messagesByConversation(conversationId),
    queryFn: () => chatService.getMessagesByConversationId(conversationId),
    enabled: !!conversationId,
    staleTime: 30 * 1000, // 30 seconds for more real-time experience
    refetchInterval: 5000, // Refetch every 5 seconds for real-time updates
  })
}

/**
 * Hook to create a new conversation
 */
export const useCreateConversation = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (conversation: Omit<NewChatConversation, 'id' | 'created_at' | 'updated_at' | 'last_message_at'>) =>
      chatService.createConversation(conversation),
    onSuccess: (newConversation) => {
      // Invalidate and refetch conversations list
      queryClient.invalidateQueries({ queryKey: chatKeys.conversationsList() })
      
      // Add the new conversation to the cache
      queryClient.setQueryData<ChatConversation[]>(chatKeys.conversationsList(), (oldData) => {
        if (oldData) {
          return [newConversation, ...oldData] // Add at the beginning for most recent first
        }
        return [newConversation]
      })
      
      // Pre-populate empty messages array for the new conversation
      queryClient.setQueryData<ChatMessage[]>(
        chatKeys.messagesByConversation(newConversation.id),
        []
      )
    },
    onError: (error) => {
      console.error('Failed to create conversation:', error)
    },
  })
}

/**
 * Hook to update a conversation
 */
export const useUpdateConversation = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, ...updates }: { id: string } & ChatConversationUpdate) =>
      chatService.updateConversation(id, updates),
    onSuccess: (updatedConversation) => {
      if (updatedConversation) {
        // Update the conversation in all relevant queries
        queryClient.invalidateQueries({ queryKey: chatKeys.conversationsList() })
        
        // Update the specific conversation in cache
        queryClient.setQueryData<ChatConversation>(
          chatKeys.conversationDetail(updatedConversation.id), 
          updatedConversation
        )
        
        // Update conversation in the list cache
        queryClient.setQueryData<ChatConversation[]>(chatKeys.conversationsList(), (oldData) => {
          if (oldData) {
            return oldData.map(conversation => 
              conversation.id === updatedConversation.id ? updatedConversation : conversation
            ).sort((a, b) => new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime())
          }
          return [updatedConversation]
        })
      }
    },
    onError: (error) => {
      console.error('Failed to update conversation:', error)
    },
  })
}

/**
 * Hook to create a new message
 */
export const useCreateMessage = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (message: Omit<NewChatMessage, 'id' | 'created_at' | 'updated_at'>) =>
      chatService.createMessage(message),
    onSuccess: (newMessage) => {
      // Invalidate conversations list to update last_message_at
      queryClient.invalidateQueries({ queryKey: chatKeys.conversationsList() })
      
      // Add the new message to the conversation's messages cache
      queryClient.setQueryData<ChatMessage[]>(
        chatKeys.messagesByConversation(newMessage.conversation_id),
        (oldData) => {
          if (oldData) {
            return [...oldData, newMessage] // Add at the end for chronological order
          }
          return [newMessage]
        }
      )
      
      // Update the conversation's last_message_at timestamp
      queryClient.setQueryData<ChatConversation>(
        chatKeys.conversationDetail(newMessage.conversation_id),
        (oldData) => {
          if (oldData) {
            return {
              ...oldData,
              last_message_at: newMessage.created_at
            }
          }
          return oldData
        }
      )
    },
    onError: (error) => {
      console.error('Failed to create message:', error)
    },
  })
}

/**
 * Hook to delete a message (soft delete)
 */
export const useDeleteMessage = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (messageId: string) => chatService.deleteMessage(messageId),
    onSuccess: (success, messageId) => {
      if (success) {
        // Find and update the message in all conversation caches
        // This is a bit complex since we need to find which conversation the message belongs to
        const chatCache = queryClient.getQueryCache()
        const messageQueries = chatCache.findAll({ queryKey: chatKeys.messages() })
        
        messageQueries.forEach((query) => {
          const messages = query.state.data as ChatMessage[] | undefined
          if (messages) {
            const updatedMessages = messages.filter(message => message.id !== messageId)
            if (updatedMessages.length !== messages.length) {
              queryClient.setQueryData(query.queryKey, updatedMessages)
            }
          }
        })
      }
    },
    onError: (error) => {
      console.error('Failed to delete message:', error)
    },
  })
}