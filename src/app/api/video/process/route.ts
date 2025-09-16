import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const { productData, videoInfo } = await request.json()
    
    if (!productData) {
      return NextResponse.json(
        { error: 'Missing product data' },
        { status: 400 }
      )
    }

    // Generate comprehensive analysis
    const prompt = `
Create a professional product video script for:

Product: ${productData.name}
Description: ${productData.description}
Key Features: ${productData.features}
Target Audience: ${productData.target_audience}
Style: ${productData.video_style}

Video File: ${videoInfo?.name || 'Screen recording'}

Create a 60-second professional video script that includes:
1. Engaging hook (0-3 seconds)
2. Problem identification (3-15 seconds)
3. Solution introduction (15-25 seconds)
4. Feature demonstrations (25-45 seconds)
5. Call to action (45-60 seconds)

Make it conversational, professional, and perfect for a ${productData.video_style} style video.
Focus on benefits, not just features.
`

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini', // Use faster, cheaper model for MVP
      messages: [
        {
          role: 'system',
          content: 'You are a professional video marketing scriptwriter specializing in SaaS and product demos. Create compelling, benefit-focused scripts that convert viewers into customers.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    })

    const script = response.choices[0].message.content || ''

    // Also generate video structure suggestions
    const structurePrompt = `
Based on this product: ${productData.name}
Features: ${productData.features}

Suggest 5 key video scenes/transitions that should be highlighted in the screen recording:
1. [Scene description]
2. [Scene description]
etc.

Keep each scene description under 15 words.
`

    const structureResponse = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a video production expert. Suggest key scenes for product demo videos.'
        },
        {
          role: 'user',
          content: structurePrompt
        }
      ],
      temperature: 0.5,
      max_tokens: 300
    })

    const videoStructure = structureResponse.choices[0].message.content || ''

    return NextResponse.json({
      success: true,
      script,
      videoStructure,
      analysis: {
        product_type: 'SaaS Tool',
        key_features: productData.features.split(',').map((f: string) => f.trim()),
        target_audience: productData.target_audience,
        video_style: productData.video_style
      }
    })

  } catch (error) {
    console.error('AI Analysis error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze product. Please check your OpenAI API key.' },
      { status: 500 }
    )
  }
}
