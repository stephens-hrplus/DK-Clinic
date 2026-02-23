// Shared types between frontend and Edge Functions

export interface ChatCompletionRequest {
  message: string
  conversationHistory?: ChatHistoryMessage[]
  conversationContext?: Record<string, any>
  model?: string
  maxTokens?: number
}

export interface ChatHistoryMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  sender_type?: 'user' | 'ai' | 'system'
}

export interface ChatCompletionResponse {
  reply: string
  functionsUsed?: string[]
  tokensUsed?: number
  model?: string
  error?: string
}

export interface GenerateTitleRequest {
  firstMessage: string
}

export interface GenerateTitleResponse {
  title: string
  error?: string
}

export interface ErrorResponse {
  error: string
  details?: string
  code?: string
}

// Function calling types
export interface FunctionCall {
  name: string
  arguments: string
}

export interface FunctionResult {
  name: string
  result: any
  error?: string
}
