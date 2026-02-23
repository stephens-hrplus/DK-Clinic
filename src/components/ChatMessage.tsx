import React from 'react'
import { format } from 'date-fns'
import { 
  UserIcon, 
  ComputerDesktopIcon, 
  ExclamationTriangleIcon,
  InformationCircleIcon 
} from '@heroicons/react/24/outline'
import { type ChatMessage as ChatMessageType } from '../services/chatService'

interface ChatMessageProps {
  message: ChatMessageType
  className?: string
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, className = '' }) => {
  const isUser = message.sender_type === 'user'
  const isSystem = message.sender_type === 'system'
  const isError = message.message_type === 'error'

  // Get appropriate icon for message type
  const getMessageIcon = () => {
    if (isError) {
      return <ExclamationTriangleIcon className="w-4 h-4" />
    }
    
    if (isSystem) {
      return <InformationCircleIcon className="w-4 h-4" />
    }
    
    if (isUser) {
      return <UserIcon className="w-4 h-4" />
    }
    
    return <ComputerDesktopIcon className="w-4 h-4" />
  }

  // Get appropriate styling for message type
  const getMessageStyling = () => {
    if (isError) {
      return {
        container: 'justify-center',
        bubble: 'bg-gradient-to-r from-red-50 to-red-100 border border-red-200 text-red-700 text-sm max-w-xs mx-auto shadow-sm',
        icon: 'text-red-500'
      }
    }
    
    if (isSystem) {
      return {
        container: 'justify-center',
        bubble: 'bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 text-blue-700 text-sm max-w-xs mx-auto shadow-sm',
        icon: 'text-blue-500'
      }
    }
    
    if (isUser) {
      return {
        container: 'justify-end',
        bubble: 'bg-gradient-to-r from-blue-500 to-blue-600 text-white max-w-xs lg:max-w-sm shadow-lg chat-bubble-user',
        icon: 'text-white'
      }
    }
    
    return {
      container: 'justify-start',
      bubble: 'bg-white border border-gray-200 text-gray-800 max-w-xs lg:max-w-sm shadow-md chat-bubble-ai',
      icon: 'text-gray-500'
    }
  }

  const styling = getMessageStyling()

  return (
    <div className={`flex ${styling.container} ${className}`}>
      <div className={`rounded-2xl px-4 py-3 ${styling.bubble} break-words`}>
        {/* Message header for non-user messages */}
        {!isUser && (
          <div className="flex items-center space-x-2 mb-2">
            <div className={styling.icon}>
              {getMessageIcon()}
            </div>
            <span className="text-xs font-medium opacity-75">
              {message.sender_name}
            </span>
            <span className="text-xs opacity-50">
              {format(new Date(message.created_at), 'HH:mm')}
            </span>
          </div>
        )}
        
        {/* Message content */}
        <div className={`${isUser ? '' : 'text-sm'} leading-relaxed whitespace-pre-wrap`}>
          {message.content}
        </div>
        
        {/* Timestamp for user messages */}
        {isUser && (
          <div className="text-xs text-blue-100 mt-2 text-right">
            {format(new Date(message.created_at), 'HH:mm')}
          </div>
        )}
        
        {/* AI processing info (for debugging) */}
        {message.ai_processing_data && Object.keys(message.ai_processing_data).length > 0 && process.env.NODE_ENV === 'development' && (
          <div className="text-xs opacity-50 mt-2 pt-2 border-t border-gray-200">
            Model: {message.ai_processing_data.model || 'N/A'}
            {message.ai_processing_data.token_count && (
              <span className="ml-2">
                (~{message.ai_processing_data.token_count} chars)
              </span>
            )}
          </div>
        )}
        
        {/* Function call indicators */}
        {message.message_type === 'function_call' && (
          <div className="text-xs opacity-75 mt-2 pt-2 border-t border-gray-200">
            <InformationCircleIcon className="w-3 h-3 inline mr-1" />
            Function executed
          </div>
        )}
        
        {/* Metadata for special message types */}
        {message.metadata && Object.keys(message.metadata).length > 0 && (
          <div className="text-xs opacity-50 mt-2">
            {message.metadata.action && (
              <span className="bg-opacity-20 bg-white px-2 py-1 rounded mr-1">
                {message.metadata.action}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default ChatMessage