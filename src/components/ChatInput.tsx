import React, { useState, useRef, useEffect } from 'react'
import { PaperAirplaneIcon } from '@heroicons/react/24/outline'

interface ChatInputProps {
  onSendMessage: (message: string) => void
  disabled?: boolean
  placeholder?: string
  className?: string
}

const ChatInput: React.FC<ChatInputProps> = ({ 
  onSendMessage, 
  disabled = false, 
  placeholder = "Type your message...",
  className = '' 
}) => {
  const [message, setMessage] = useState('')
  const [isComposing, setIsComposing] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-resize textarea based on content
  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`
    }
  }

  useEffect(() => {
    adjustTextareaHeight()
  }, [message])

  // Handle message submission
  const handleSubmit = async () => {
    const trimmedMessage = message.trim()
    if (!trimmedMessage || disabled || isComposing) {
      return
    }

    // Clear input immediately for better UX
    setMessage('')
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }

    // Send message
    try {
      await onSendMessage(trimmedMessage)
    } catch (error) {
      // If message failed to send, restore it
      console.error('Failed to send message:', error)
      setMessage(trimmedMessage)
    }
  }

  // Handle key presses
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      if (e.shiftKey) {
        // Allow new line with Shift+Enter
        return
      } else {
        // Send message with Enter
        e.preventDefault()
        handleSubmit()
      }
    }
  }

  // Handle input change
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value)
  }

  // Handle composition events (for IME input)
  const handleCompositionStart = () => {
    setIsComposing(true)
  }

  const handleCompositionEnd = () => {
    setIsComposing(false)
  }

  return (
    <div className={`p-5 ${className}`}>
      <div className="flex items-end space-x-3">
        {/* Text Input */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onCompositionStart={handleCompositionStart}
            onCompositionEnd={handleCompositionEnd}
            placeholder={placeholder}
            disabled={disabled}
            className={`
              w-full px-4 py-3 pr-12 bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 rounded-2xl 
              resize-none outline-none transition-all duration-200
              focus:bg-white focus:border-blue-300 focus:ring-2 focus:ring-blue-100 focus:shadow-md
              disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed
              text-sm leading-relaxed min-h-[52px] max-h-[120px] shadow-sm
            `}
            rows={1}
            style={{ 
              scrollbarWidth: 'thin',
              scrollbarColor: '#cbd5e1 #f1f5f9' 
            }}
          />
          
          {/* Character count indicator for long messages */}
          {message.length > 800 && (
            <div className="absolute bottom-1 left-3 text-xs text-gray-400 bg-white px-2 py-1 rounded">
              {message.length}/1000
            </div>
          )}
        </div>

        {/* Send Button */}
        <button
          onClick={handleSubmit}
          disabled={!message.trim() || disabled || isComposing}
          className={`
            flex items-center justify-center w-12 h-12 rounded-xl
            text-white transition-all duration-200 flex-shrink-0 shadow-md
            ${!message.trim() || disabled || isComposing
              ? 'bg-gray-300 cursor-not-allowed shadow-sm' 
              : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 transform hover:scale-105 shadow-lg hover:shadow-blue-500/25'
            }
          `}
          aria-label="Send message"
        >
          <PaperAirplaneIcon className="w-5 h-5" />
        </button>
      </div>
      
      {/* Helper text */}
      <div className="mt-3 text-xs text-gray-400 flex justify-between items-center">
        <span className="flex items-center space-x-1">
          <span>Press</span>
          <kbd className="px-1.5 py-0.5 bg-gray-100 border border-gray-200 rounded text-xs font-mono">Enter</kbd>
          <span>to send</span>
        </span>
        {disabled && (
          <span className="text-orange-500 font-medium">AI Assistant is currently unavailable</span>
        )}
      </div>
    </div>
  )
}

export default ChatInput