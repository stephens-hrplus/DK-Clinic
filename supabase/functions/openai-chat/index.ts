import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { corsHeaders, handleCors } from '../_shared/cors.ts'
import type { ChatCompletionRequest, ChatCompletionResponse, ErrorResponse } from '../_shared/types.ts'

// OpenAI API configuration (supports OpenAI-compatible APIs like DeepSeek)
const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY')
const OPENAI_BASE_URL = Deno.env.get('OPENAI_BASE_URL') || 'https://api.openai.com/v1'
const OPENAI_MODEL = Deno.env.get('OPENAI_MODEL') || 'gpt-4o'
const OPENAI_MAX_TOKENS = parseInt(Deno.env.get('OPENAI_MAX_TOKENS') || '4096')
const ENABLE_FUNCTION_CALLING = Deno.env.get('ENABLE_FUNCTION_CALLING') !== 'false' // Default to true

// Models known to support function calling
const FUNCTION_CALLING_MODELS = [
  'gpt-4',
  'gpt-4-turbo',
  'gpt-4o',
  'gpt-3.5-turbo',
  'claude-3',
  'claude-sonnet',
  'anthropic/claude',
  'openai/gpt',
  'openrouter/free', // OpenRouter's free models router - intelligently selects models with function calling
  'google/gemini',
  'meta-llama/llama-3',
  'mistral',
  'qwen'
]

// Check if current model supports function calling
function supportsToolUse(modelName: string): boolean {
  if (!ENABLE_FUNCTION_CALLING) return false
  
  // OpenRouter free models router is designed to select models that support needed features
  if (modelName.toLowerCase().includes('openrouter/free')) return true
  
  return FUNCTION_CALLING_MODELS.some(m => modelName.toLowerCase().includes(m.toLowerCase()))
}

// Supabase configuration
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

// Function definitions for OpenAI function calling
const functionDefinitions = [
  {
    type: 'function',
    function: {
      name: 'get_all_patients',
      description: 'Get all patients in the clinic database',
      parameters: { type: 'object', properties: {} }
    }
  },
  {
    type: 'function',
    function: {
      name: 'search_patients',
      description: 'Search for patients by name, email, or other criteria',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search query for patient name, email, or other details' }
        },
        required: ['query']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_patient_by_id',
      description: 'Get a specific patient by their ID',
      parameters: {
        type: 'object',
        properties: {
          patientId: { type: 'string', description: 'The unique ID of the patient' }
        },
        required: ['patientId']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_all_doctors',
      description: 'Get all doctors in the clinic',
      parameters: { type: 'object', properties: {} }
    }
  },
  {
    type: 'function',
    function: {
      name: 'search_doctors',
      description: 'Search for doctors by name, specialization, or other criteria',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search query for doctor name, specialization, or other details' }
        },
        required: ['query']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_doctors_by_specialization',
      description: 'Get all doctors with a specific specialization',
      parameters: {
        type: 'object',
        properties: {
          specialization: { type: 'string', description: 'Medical specialization (e.g., Cardiology, Pediatrics)' }
        },
        required: ['specialization']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_all_appointments',
      description: 'Get all appointments in the clinic',
      parameters: { type: 'object', properties: {} }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_appointments_by_patient',
      description: 'Get all appointments for a specific patient',
      parameters: {
        type: 'object',
        properties: {
          patientId: { type: 'string', description: 'The unique ID of the patient' }
        },
        required: ['patientId']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_appointments_by_doctor',
      description: 'Get all appointments for a specific doctor',
      parameters: {
        type: 'object',
        properties: {
          doctorId: { type: 'string', description: 'The unique ID of the doctor' }
        },
        required: ['doctorId']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'create_appointment',
      description: 'Book a new appointment',
      parameters: {
        type: 'object',
        properties: {
          appointmentData: {
            type: 'object',
            properties: {
              patient_id: { type: 'string', description: 'ID of the patient' },
              doctor_id: { type: 'string', description: 'ID of the doctor' },
              appointment_date: { type: 'string', description: 'Appointment date in YYYY-MM-DD format' },
              appointment_time: { type: 'string', description: 'Appointment time in HH:MM format' },
              type: { type: 'string', description: 'Type of appointment (e.g., Consultation, Follow-up)' },
              reason: { type: 'string', description: 'Reason for the appointment' },
              priority: { type: 'string', enum: ['Low', 'Medium', 'High'], description: 'Priority level' }
            },
            required: ['patient_id', 'doctor_id', 'appointment_date', 'appointment_time']
          }
        },
        required: ['appointmentData']
      }
    }
  }
]

// System prompt for the AI assistant
const systemPrompt = `You are DK Clinic's AI Assistant, a helpful and professional healthcare administrative assistant. Your role is to help clinic staff and patients with:

1. **Patient Management**: Search for existing patients, create new patient records, and update patient information
2. **Doctor Information**: Provide information about doctors, their specializations, and availability
3. **Appointment Management**: Help book appointments, check schedules, update appointments, and handle cancellations

**Guidelines:**
- Always be professional, empathetic, and helpful
- When booking appointments, confirm all details with the user
- For patient data updates, always confirm changes before applying them
- If you cannot find specific information, offer to search using different criteria
- Suggest appropriate next steps when helping with complex requests
- For medical emergencies, direct users to contact emergency services immediately
- Maintain patient confidentiality and only share information when appropriate

**Current Date**: ${new Date().toLocaleDateString()}

You have access to clinic management functions to help with these tasks. Use them wisely and always confirm important actions with users before proceeding.`

// Execute database functions via Supabase
async function executeFunction(functionName: string, args: any): Promise<any> {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    throw new Error('Supabase not configured')
  }

  const supabaseClient = {
    from: (table: string) => ({
      select: async (columns = '*') => {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=${columns}`, {
          headers: {
            'apikey': SUPABASE_SERVICE_KEY,
            'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`,
            'Content-Type': 'application/json'
          }
        })
        const data = await response.json()
        return { data, error: null }
      },
      insert: async (values: any) => {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
          method: 'POST',
          headers: {
            'apikey': SUPABASE_SERVICE_KEY,
            'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=representation'
          },
          body: JSON.stringify(values)
        })
        const data = await response.json()
        return { data, error: null }
      }
    })
  }

  // Route function calls to appropriate Supabase operations
  if (functionName === 'get_all_patients') {
    const { data } = await supabaseClient.from('patients').select()
    return data || []
  } else if (functionName === 'search_patients') {
    const { data } = await supabaseClient.from('patients').select()
    if (!data) return []
    const query = args.query.toLowerCase()
    return data.filter((p: any) => 
      p.name?.toLowerCase().includes(query) ||
      p.email?.toLowerCase().includes(query) ||
      p.phone?.includes(query)
    )
  } else if (functionName === 'get_patient_by_id') {
    const { data } = await supabaseClient.from('patients').select()
    if (!data) return null
    return data.find((p: any) => p.id === args.patientId) || null
  } else if (functionName === 'get_all_doctors') {
    const { data } = await supabaseClient.from('doctors').select()
    return data || []
  } else if (functionName === 'search_doctors') {
    const { data } = await supabaseClient.from('doctors').select()
    if (!data) return []
    const query = args.query.toLowerCase()
    return data.filter((d: any) => 
      d.name?.toLowerCase().includes(query) ||
      d.email?.toLowerCase().includes(query) ||
      d.specialization?.toLowerCase().includes(query)
    )
  } else if (functionName === 'get_doctors_by_specialization') {
    const { data } = await supabaseClient.from('doctors').select()
    if (!data) return []
    const spec = args.specialization.toLowerCase()
    return data.filter((d: any) => 
      d.specialization?.toLowerCase().includes(spec)
    )
  } else if (functionName === 'get_all_appointments') {
    const { data } = await supabaseClient.from('appointments').select()
    return data || []
  } else if (functionName === 'get_appointments_by_patient') {
    const { data } = await supabaseClient.from('appointments').select()
    if (!data) return []
    return data.filter((a: any) => a.patient_id === args.patientId)
  } else if (functionName === 'get_appointments_by_doctor') {
    const { data } = await supabaseClient.from('appointments').select()
    if (!data) return []
    return data.filter((a: any) => a.doctor_id === args.doctorId)
  } else if (functionName === 'create_appointment') {
    const { data } = await supabaseClient.from('appointments').insert(args.appointmentData)
    return data || null
  }

  return null
}

serve(async (req: Request) => {
  // Handle CORS
  const corsResponse = handleCors(req)
  if (corsResponse) return corsResponse

  try {
    console.log('🔵 Edge Function invoked')
    console.log('Environment check:', {
      hasOpenAIKey: !!OPENAI_API_KEY,
      baseUrl: OPENAI_BASE_URL,
      model: OPENAI_MODEL,
      hasSupabaseUrl: !!SUPABASE_URL,
      hasSupabaseKey: !!SUPABASE_SERVICE_KEY
    })

    // Validate OpenAI API key
    if (!OPENAI_API_KEY) {
      console.error('❌ OpenAI API key not configured')
      const error: ErrorResponse = {
        error: 'OpenAI API key not configured',
        details: 'OPENAI_API_KEY environment variable is missing'
      }
      return new Response(JSON.stringify(error), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // Parse request body
    const body: ChatCompletionRequest = await req.json()
    const { message, conversationHistory = [], conversationContext = {}, model, maxTokens } = body

    console.log('🤖 Processing chat request:', message)

    // Build messages for OpenAI
    const messages: any[] = [
      { role: 'system', content: systemPrompt }
    ]

    // Add conversation history
    for (const historyMsg of conversationHistory.slice(-10)) {
      if (historyMsg.role === 'user' || historyMsg.sender_type === 'user') {
        messages.push({ role: 'user', content: historyMsg.content })
      } else if (historyMsg.role === 'assistant' || historyMsg.sender_type === 'ai') {
        messages.push({ role: 'assistant', content: historyMsg.content })
      }
    }

    // Add current message
    messages.push({ role: 'user', content: message })

    // Determine if we should use function calling
    const modelToUse = model || OPENAI_MODEL
    const useTools = supportsToolUse(modelToUse)
    console.log(`🤖 Using model: ${modelToUse}, Function calling: ${useTools ? 'enabled' : 'disabled'}`)

    // Build API request payload
    const requestPayload: any = {
      model: modelToUse,
      messages,
      max_tokens: maxTokens || OPENAI_MAX_TOKENS,
      temperature: 0.7
    }

    // Only add tools if the model supports them
    if (useTools) {
      requestPayload.tools = functionDefinitions
      requestPayload.tool_choice = 'auto'
    }

    // Call OpenAI API (or compatible API like DeepSeek)
    console.log('📤 Calling API:', OPENAI_BASE_URL)
    const openaiResponse = await fetch(`${OPENAI_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestPayload)
    })

    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.json()
      console.error('❌ API error:', errorData)
      throw new Error(`API error: ${errorData.error?.message || openaiResponse.statusText}`)
    }

    const completion = await openaiResponse.json()
    console.log('📥 OpenAI response received')

    const aiMessage = completion.choices[0]?.message
    let finalReply = aiMessage?.content || ''
    const functionsUsed: string[] = []

    // Handle function calls only if tools are enabled and supported
    if (useTools && aiMessage?.tool_calls && aiMessage.tool_calls.length > 0) {
      console.log(`🔧 Processing ${aiMessage.tool_calls.length} function call(s)`)

      for (const toolCall of aiMessage.tool_calls) {
        if (toolCall.type === 'function') {
          const functionName = toolCall.function.name
          const functionArgs = JSON.parse(toolCall.function.arguments)
          
          functionsUsed.push(functionName)
          console.log(`⚙️ Executing: ${functionName}`)

          try {
            // Execute the function
            const functionResult = await executeFunction(functionName, functionArgs)
            
            // Continue conversation with function result
            const followUpMessages = [
              ...messages,
              aiMessage,
              {
                role: 'tool',
                tool_call_id: toolCall.id,
                content: JSON.stringify(functionResult)
              }
            ]

            const followUpResponse = await fetch(`${OPENAI_BASE_URL}/chat/completions`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${OPENAI_API_KEY}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                model: model || OPENAI_MODEL,
                messages: followUpMessages,
                max_tokens: maxTokens || OPENAI_MAX_TOKENS,
                temperature: 0.7
              })
            })

            if (!followUpResponse.ok) {
              const errorData = await followUpResponse.json().catch(() => ({ error: 'Unknown error' }))
              throw new Error(`Follow-up API error: ${errorData.error || followUpResponse.statusText}`)
            }

            const followUpCompletion = await followUpResponse.json()
            
            if (followUpCompletion.choices && followUpCompletion.choices.length > 0) {
              finalReply = followUpCompletion.choices[0]?.message?.content || finalReply
            } else {
              console.warn('⚠️ No choices in follow-up response, keeping original reply')
            }
            
          } catch (error) {
            console.error(`❌ Function execution error: ${functionName}`, error)
            finalReply += `\n\nI encountered an error while trying to ${functionName.replace(/_/g, ' ')}. Please try again.`
          }
        }
      }
    }

    // Prepare response
    const response: ChatCompletionResponse = {
      reply: finalReply || "I apologize, but I couldn't generate a response. Please try again.",
      functionsUsed: functionsUsed.length > 0 ? functionsUsed : undefined,
      tokensUsed: completion.usage?.total_tokens,
      model: completion.model
    }

    console.log('✅ Chat processing complete')
    return new Response(JSON.stringify(response), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('❌ Edge Function Error:', error)
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack')
    const errorResponse: ErrorResponse = {
      error: 'Failed to process chat request',
      details: error instanceof Error ? error.message : String(error)
    }
    return new Response(JSON.stringify(errorResponse), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})
