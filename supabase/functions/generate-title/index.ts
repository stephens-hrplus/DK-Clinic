import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { corsHeaders, handleCors } from '../_shared/cors.ts'
import type { GenerateTitleRequest, GenerateTitleResponse, ErrorResponse } from '../_shared/types.ts'

// OpenAI API configuration (supports OpenAI-compatible APIs like DeepSeek)
const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY')
const OPENAI_BASE_URL = Deno.env.get('OPENAI_BASE_URL') || 'https://api.openai.com/v1'

serve(async (req: Request) => {
  // Handle CORS
  const corsResponse = handleCors(req)
  if (corsResponse) return corsResponse

  try {
    // Validate OpenAI API key
    if (!OPENAI_API_KEY) {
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
    const body: GenerateTitleRequest = await req.json()
    const { firstMessage } = body

    if (!firstMessage) {
      const error: ErrorResponse = {
        error: 'Missing required field',
        details: 'firstMessage is required'
      }
      return new Response(JSON.stringify(error), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    console.log('📝 Generating conversation title for:', firstMessage.substring(0, 50))
    console.log('📍 Using API:', OPENAI_BASE_URL)

    // Call OpenAI API (or compatible) to generate title
    const openaiResponse = await fetch(`${OPENAI_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'Generate a concise, descriptive title (max 6 words) for a clinic chat conversation based on the user\'s first message. Focus on the main topic or request. Return only the title, nothing else.'
          },
          {
            role: 'user',
            content: firstMessage
          }
        ],
        max_tokens: 50,
        temperature: 0.5
      })
    })

    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.json()
      throw new Error(`OpenAI API error: ${errorData.error?.message || 'Unknown error'}`)
    }

    const completion = await openaiResponse.json()
    const title = completion.choices[0]?.message?.content?.trim() || 'Chat Conversation'

    console.log('✅ Title generated:', title)

    const response: GenerateTitleResponse = { title }
    return new Response(JSON.stringify(response), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('❌ Error generating title:', error)
    
    // Fallback to default title on error
    const response: GenerateTitleResponse = { 
      title: 'Chat Conversation',
      error: error instanceof Error ? error.message : String(error)
    }
    return new Response(JSON.stringify(response), {
      status: 200, // Return 200 with fallback title
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})
