import { patientService } from './patientService'
import { doctorService } from './doctorService'
import { appointmentService } from './appointmentService'
import type { ChatMessage } from './chatService'

// Edge Function endpoints
const getEdgeFunctionUrl = (functionName: string): string => {
  const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL
  if (!supabaseUrl || supabaseUrl === 'your_supabase_project_url') {
    throw new Error('Supabase URL not configured')
  }
  return `${supabaseUrl}/functions/v1/${functionName}`
}

// Check if Edge Functions are available
const isEdgeFunctionsAvailable = (): boolean => {
  try {
    const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL
    return !!(supabaseUrl && supabaseUrl !== 'your_supabase_project_url')
  } catch {
    return false
  }
}

console.log('🔧 AI Service initialized')
console.log('🌐 Edge Functions available:', isEdgeFunctionsAvailable())
console.log('📍 Supabase URL:', (import.meta as any).env.VITE_SUPABASE_URL ? 'Configured' : 'Not configured')

// System prompt is now in the Edge Function, but we keep fallback logic here

export const aiService = {
  /**
   * Check if AI is configured and available
   */
  isAvailable(): boolean {
    return isEdgeFunctionsAvailable()
  },

  /**
   * Determine if a message is asking to search for patients
   */
  isPatientSearchQuery(lowerMessage: string): boolean {
    // Direct search commands
    const directSearch = (lowerMessage.includes('find') || lowerMessage.includes('search') || lowerMessage.includes('look')) && lowerMessage.includes('patient')
    
    // Questions about existence
    const existenceQuestions = (
      (lowerMessage.includes('are there') || lowerMessage.includes('is there') || lowerMessage.includes('do we have') || 
       lowerMessage.includes('do you have') || lowerMessage.includes('any') || lowerMessage.includes('show me')) &&
      (lowerMessage.includes('patient') || lowerMessage.includes('patients'))
    )
    
    // Name-based queries
    const nameQueries = (
      (lowerMessage.includes('patient') || lowerMessage.includes('patients')) &&
      (lowerMessage.includes('named') || lowerMessage.includes('called') || lowerMessage.includes('with name'))
    )
    
    return directSearch || existenceQuestions || nameQueries
  },

  /**
   * Extract search query from various message patterns
   */
  extractSearchQuery(message: string): string {
    // Pattern 1: "Are there any patients named John?" / "Do we have patients named Jane?"
    const existencePattern = /(?:are there|is there|do (?:we|you) have).*?patients?\s+(?:named|called|with name)\s+([a-zA-Z\s]+)/i
    let match = message.match(existencePattern)
    if (match) return match[1].trim()
    
    // Pattern 2: "patients named John" / "any patients called Jane"
    const namedPattern = /patients?\s+(?:named|called|with name)\s+([a-zA-Z\s]+)/i
    match = message.match(namedPattern)
    if (match) return match[1].trim()
    
    // Pattern 3: "find patient named John" / "search for patient Sarah"
    const specificPattern = /(?:find|search|look).*?patients?\s+(?:named|called|with name)\s+([a-zA-Z\s]+)/i
    match = message.match(specificPattern)
    if (match) return match[1].trim()
    
    // Pattern 4: "show me John Smith" / "find John" where we infer it's a patient search
    const nameOnlyPattern = /(?:find|search|look|show me)(?:\s+(?:for|a|an|the))?\s+([a-zA-Z\s]{2,})/i
    match = message.match(nameOnlyPattern)
    if (match) {
      const potentialName = match[1].trim()
      const excludeWords = ['patient', 'patients', 'named', 'called', 'a', 'an', 'the', 'for', 'any', 'some']
      const cleanName = potentialName.split(' ')
        .filter(word => !excludeWords.includes(word.toLowerCase()))
        .join(' ')
      
      if (cleanName.length > 1) return cleanName
    }
    
    // Pattern 5: Extract name after "named" or "called" anywhere in the message
    const anyNamedPattern = /(?:named|called)\s+([a-zA-Z\s]{2,})/i
    match = message.match(anyNamedPattern)
    if (match) {
      const name = match[1].trim()
      // Remove common trailing words like "?"
      return name.replace(/[?.,!].*$/, '').trim()
    }
    
    return ''
  },

  /**
   * Get simple response for common queries (fallback when OpenAI fails)
   */
  async getSimpleResponse(message: string): Promise<string | null> {
    const lowerMessage = message.toLowerCase()
    
    // Handle greetings
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return "Hello! Welcome to DK Clinic. I'm your AI assistant. I can help you with appointments, patient information, and doctor schedules. How can I assist you today?"
    }
    
    // Handle general help requests
    if (lowerMessage.includes('help') && !lowerMessage.includes('appointment') && !lowerMessage.includes('patient') && !lowerMessage.includes('doctor')) {
      return "I can help you with:\n• Booking and managing appointments\n• Finding patient information\n• Getting doctor details and schedules\n• Creating new patient records\n\nWhat specifically would you like assistance with?"
    }
    
    // Handle patient search requests with actual search functionality
    if (this.isPatientSearchQuery(lowerMessage)) {
      // Extract potential patient name from the message
      const searchQuery = this.extractSearchQuery(message)
      
      if (searchQuery) {
        try {
          // Actually search for the patient
          const patients = await patientService.search(searchQuery)
          
          if (patients && patients.length > 0) {
            let response = `Found ${patients.length} patient${patients.length > 1 ? 's' : ''} matching "${searchQuery}":\n\n`
            
            patients.slice(0, 3).forEach((patient, index) => {
              response += `${index + 1}. **${patient.name}**\n`
              response += `   • Email: ${patient.email}\n`
              response += `   • Phone: ${patient.phone}\n`
              response += `   • Age: ${patient.age}, ${patient.gender}\n`
              response += `   • Status: ${patient.status}\n\n`
            })
            
            if (patients.length > 3) {
              response += `... and ${patients.length - 3} more results.\n\n`
            }
            
            response += "Would you like more details about any of these patients or help with something else?"
            return response
          } else {
            return `I couldn't find any patients matching "${searchQuery}". \n\nYou can try:\n• Searching with a different name spelling\n• Using just the first or last name\n• Searching by email or phone number\n\nOr would you like me to help create a new patient record?`
          }
        } catch (error) {
          console.error('Error searching patients:', error)
          return `I encountered an error while searching for "${searchQuery}". Please try again or contact support if the issue persists.`
        }
      } else {
        return "I can help you find patient records. Please provide:\n• Patient name (e.g., 'Find John Smith')\n• Email address\n• Phone number\n• Patient ID\n\nWhat's the patient's name or other identifying information?"
      }
    }
    
    // Handle doctor availability queries  
    if ((lowerMessage.includes('doctor') || lowerMessage.includes('physician')) && 
        (lowerMessage.includes('available') || lowerMessage.includes('availability') || lowerMessage.includes('free') || lowerMessage.includes('schedule'))) {
      
      let timeframe = 'today'
      if (lowerMessage.includes('tomorrow')) timeframe = 'tomorrow'
      else if (lowerMessage.includes('today')) timeframe = 'today'
      else if (lowerMessage.includes('next week')) timeframe = 'next week'
      else if (lowerMessage.includes('this week')) timeframe = 'this week'
      
      try {
        const doctors = await doctorService.getAll()
        if (doctors && doctors.length > 0) {
          let response = `I'll check doctor availability for ${timeframe}. Here are our available doctors:\n\n`
          doctors.slice(0, 5).forEach(doctor => {
            response += `• **${doctor.name}** (${doctor.specialization}) - ${doctor.status}\n`
          })
          response += `\nWould you like me to help you book an appointment with any of these doctors?`
          return response
        }
      } catch (error) {
        console.error('Error fetching doctors:', error)
      }
      return `I can help you check doctor availability for ${timeframe}. Please try asking again or contact the clinic directly.`
    }
    
    // Handle appointment booking requests
    if (lowerMessage.includes('appointment') && (lowerMessage.includes('book') || lowerMessage.includes('schedule') || lowerMessage.includes('make'))) {
      return "I'd be happy to help you book an appointment! To get started, I'll need:\n• Patient name\n• Preferred doctor or specialization\n• Preferred date and time\n\nWho is the appointment for?"
    }
    
    // Handle appointment checking/viewing
    if (lowerMessage.includes('appointment') && (lowerMessage.includes('check') || lowerMessage.includes('view') || lowerMessage.includes('see') || lowerMessage.includes('today') || lowerMessage.includes('tomorrow'))) {
      let timeframe = 'today'
      if (lowerMessage.includes('tomorrow')) timeframe = 'tomorrow'
      else if (lowerMessage.includes('today')) timeframe = 'today'
      
      try {
        const appointments = await appointmentService.getAll()
        const today = new Date().toISOString().split('T')[0]
        const filteredAppts = appointments.filter(apt => 
          apt.appointment_date === today && apt.status !== 'cancelled'
        )
        
        if (filteredAppts.length > 0) {
          let response = `Here are the appointments scheduled for ${timeframe}:\n\n`
          filteredAppts.slice(0, 5).forEach(apt => {
            response += `• ${apt.appointment_time} - ${apt.patient_id} with ${apt.doctor_id} (${apt.status})\n`
          })
          response += `\nWould you like more details about any of these appointments?`
          return response
        } else {
          return `No appointments found for ${timeframe}. Would you like to book a new appointment?`
        }
      } catch (error) {
        console.error('Error fetching appointments:', error)
      }
      return `I can help you check appointments. Please try again or use the Appointments page.`
    }
    
    // Handle general appointment queries
    if (lowerMessage.includes('appointment')) {
      return "I can help you with appointments! I can:\n• Book new appointments\n• Check existing bookings\n• Reschedule appointments\n• Cancel appointments\n\nWhat would you like to do?"
    }
    
    // Handle patient creation requests
    if (lowerMessage.includes('patient') && (lowerMessage.includes('new') || lowerMessage.includes('add') || lowerMessage.includes('create') || lowerMessage.includes('register'))) {
      return "I'll help you create a new patient record. I'll need:\n• Full name\n• Email address\n• Phone number\n• Age\n• Gender\n• Address\n\nLet's start with the patient's full name."
    }
    
    // Handle general patient queries
    if (lowerMessage.includes('patient')) {
      return "I can assist with patient management:\n• Search for existing patients\n• Create new patient records\n• Update patient information\n• View patient details\n\nWhat do you need help with?"
    }
    
    // Handle doctor information requests
    if (lowerMessage.includes('doctor') && (lowerMessage.includes('list') || lowerMessage.includes('show') || lowerMessage.includes('all'))) {
      try {
        const doctors = await doctorService.getAll()
        if (doctors && doctors.length > 0) {
          let response = "Here are our available doctors:\n\n"
          doctors.forEach(doctor => {
            response += `🩺 **${doctor.name}** - ${doctor.specialization}\n`
            response += `   • Email: ${doctor.email}\n`
            response += `   • Phone: ${doctor.phone}\n`
            response += `   • Status: ${doctor.status}\n\n`
          })
          response += "Would you like more details about any specific doctor?"
          return response
        }
      } catch (error) {
        console.error('Error fetching doctors:', error)
      }
      return "I can help you find doctor information. Please try again or visit the Doctors page."
    }
    
    // Handle doctor search by specialization
    const specializationMatch = lowerMessage.match(/cardiologist|cardiology|pediatrician|pediatrics|dermatologist|dermatology|orthopedic|neurologist|neurology/i)
    if (specializationMatch) {
      const specialization = specializationMatch[0]
      try {
        const doctors = await doctorService.search(specialization)
        if (doctors && doctors.length > 0) {
          let response = `Our ${specialization} specialist${doctors.length > 1 ? 's' : ''}:\n\n`
          doctors.forEach(doctor => {
            response += `🩺 **${doctor.name}** - ${doctor.specialization}\n`
            response += `   • Email: ${doctor.email}\n`
            response += `   • Phone: ${doctor.phone}\n`
            response += `   • Status: ${doctor.status}\n\n`
          })
          response += `Would you like to book an appointment with ${doctors.length === 1 ? doctors[0].name : 'one of these doctors'}?`
          return response
        } else {
          return `I couldn't find any ${specialization} specialists at the moment. Would you like to see all available doctors?`
        }
      } catch (error) {
        console.error('Error searching doctors by specialization:', error)
      }
    }
    
    // Handle general doctor queries
    if (lowerMessage.includes('doctor') || lowerMessage.includes('physician')) {
      return "I can provide information about our doctors, their specializations, and availability. Would you like to:\n• See all available doctors\n• Search by specialization\n• Check doctor availability\n• Book an appointment"
    }
    
    // Handle emergency situations
    if (lowerMessage.includes('emergency') || lowerMessage.includes('urgent') || lowerMessage.includes('pain')) {
      return "⚠️ **For medical emergencies, please call 911 immediately.**\n\nFor urgent but non-emergency situations, I can help you:\n• Find the next available appointment\n• Connect you with our on-call staff\n• Provide general clinic information\n\nIs this a medical emergency requiring immediate attention?"
    }
    
    return null // Return null if no pattern matches
  },

  /**
   * Process a chat message and generate AI response
   */
  async processMessage(
    message: string,
    conversationHistory: ChatMessage[] = [],
    conversationContext: Record<string, any> = {}
  ): Promise<{ reply: string; model?: string; tokensUsed?: number; functionsUsed?: string[] }> {
    console.log('🤖 Processing message:', message)
    console.log('🔍 Edge Functions Status:', isEdgeFunctionsAvailable() ? '✅ ACTIVE - Will use secure backend' : '❌ NOT CONFIGURED - Using fallback')
    
    if (!isEdgeFunctionsAvailable()) {
      console.error('⚠️⚠️⚠️ Edge Functions NOT AVAILABLE - Check VITE_SUPABASE_URL in .env file')
      console.error('This means you are NOT using AI and data might be cached/outdated!')
      console.log('📝 Using database-backed fallback response...')
      const fallbackResponse = await this.getSimpleResponse(message)
      if (fallbackResponse) {
        console.log('✅ Fallback response generated from real database query')
        return { reply: fallbackResponse }
      }
      return { reply: "I apologize, but the AI assistant is currently not available. Please ensure Supabase is configured properly." }
    }

    try {
      console.log('📝 Starting AI processing via Edge Function...')
      
      // Prepare conversation history for Edge Function
      const historyFormatted = conversationHistory.slice(-10).map(msg => ({
        role: msg.sender_type === 'user' ? 'user' as const : 'assistant' as const,
        content: msg.content,
        sender_type: msg.sender_type
      }))

      // Call Supabase Edge Function
      const edgeFunctionUrl = getEdgeFunctionUrl('openai-chat')
      console.log('📤 Calling Edge Function:', edgeFunctionUrl)

      const response = await fetch(edgeFunctionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': (import.meta as any).env.VITE_SUPABASE_ANON_KEY || ''
        },
        body: JSON.stringify({
          message,
          conversationHistory: historyFormatted,
          conversationContext
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(`Edge Function error: ${errorData.error || response.statusText}`)
      }

      const data = await response.json()
      console.log('📥 Edge Function response received')

      if (data.functionsUsed && data.functionsUsed.length > 0) {
        console.log('🔧 Functions used:', data.functionsUsed.join(', '))
      }

      if (data.tokensUsed) {
        console.log('🎫 Tokens used:', data.tokensUsed)
      }

      return {
        reply: data.reply || "I apologize, but I couldn't generate a response. Please try again.",
        model: data.model,
        tokensUsed: data.tokensUsed,
        functionsUsed: data.functionsUsed
      }

    } catch (error) {
      console.error('❌ Error processing AI message via Edge Function:', error)
      
      const errorMessage = error instanceof Error ? error.message : String(error)
      
      console.error('Error details:', {
        message: errorMessage,
        type: error?.constructor?.name
      })
      
      // Handle rate limit / quota exceeded errors
      if (errorMessage.includes('429') || errorMessage.includes('quota') || errorMessage.includes('rate limit')) {
        console.warn('⚠️ OpenAI quota exceeded - switching to database-backed responses')
        const fallbackResponse = await this.getSimpleResponse(message)
        if (fallbackResponse) {
          console.log('✅ Using database fallback response')
          return { reply: fallbackResponse }
        }
        return { reply: "I'm currently using a backup system. I can still help you with appointments, patients, and doctor information. What would you like to know?" }
      }
      
      // Handle API key or auth errors
      if (errorMessage.includes('API key') || errorMessage.includes('authentication') || errorMessage.includes('401') || errorMessage.includes('403')) {
        console.error('🔑 Authentication issue detected')
        const fallbackResponse = await this.getSimpleResponse(message)
        if (fallbackResponse) {
          console.log('✅ Using database fallback response')
          return { reply: fallbackResponse }
        }
        return { reply: "I'm having trouble with my AI connection, but I can still access the clinic database. How can I help you?" }
      }
      
      // Fallback to simple response for any other error
      const fallbackResponse = await this.getSimpleResponse(message)
      if (fallbackResponse) {
        console.log('📝 Using database fallback response due to AI error')
        return { reply: fallbackResponse }
      }
      
      return { reply: "I'm currently running in backup mode, but I can still help you with appointments, patients, and doctor information. What do you need?" }
    }
  },

  /**
   * Generate a conversation title based on the first few messages
   */
  async generateConversationTitle(firstMessage: string): Promise<string> {
    if (!isEdgeFunctionsAvailable()) {
      return 'Chat Conversation'
    }

    try {
      const edgeFunctionUrl = getEdgeFunctionUrl('generate-title')
      console.log('📝 Generating conversation title...')

      const response = await fetch(edgeFunctionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': (import.meta as any).env.VITE_SUPABASE_ANON_KEY || ''
        },
        body: JSON.stringify({
          firstMessage
        })
      })

      const data = await response.json()
      
      if (data.error) {
        console.warn('Error generating title, using fallback:', data.error)
      }

      return data.title || 'Chat Conversation'
    } catch (error) {
      console.error('Error generating conversation title:', error)
      return 'Chat Conversation'
    }
  }
}