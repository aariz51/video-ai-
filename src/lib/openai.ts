import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export interface ProductAnalysis {
  product_type: string
  key_features: string[]
  target_audience: string
  video_structure: VideoSection[]
  suggested_narration: string
}

export interface VideoSection {
  section_name: string
  duration: number
  content_focus: string
  transition_type: string
}

export const analyzeProduct = async (
  description: string,
  videoMetadata?: any
): Promise<ProductAnalysis> => {
  const prompt = `
    Analyze this product and create a professional video structure:
    
    Product Description: ${description}
    Video Metadata: ${JSON.stringify(videoMetadata)}
    
    Please provide:
    1. Product type classification
    2. Key features to highlight
    3. Target audience
    4. Optimal video structure with sections
    5. Professional narration script
    
    Format as JSON matching the ProductAnalysis interface.
  `

  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: 'You are an expert video marketing strategist specializing in SaaS and product demos. Analyze products and create optimal video structures.'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.3,
  })

  return JSON.parse(response.choices[0].message.content || '{}')
}

export const generateScript = async (
  analysis: ProductAnalysis,
  duration: number = 60
): Promise<string> => {
  const prompt = `
    Create a ${duration}-second professional product video script based on:
    ${JSON.stringify(analysis)}
    
    Requirements:
    - Engaging hook in first 3 seconds
    - Clear problem-solution narrative
    - Feature demonstrations with benefits
    - Strong call-to-action
    - Professional, conversational tone
  `

  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: 'You are a professional video scriptwriter specializing in product demos and SaaS marketing.'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.7,
  })

  return response.choices[0].message.content || ''
}
