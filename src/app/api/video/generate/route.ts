import { NextRequest, NextResponse } from 'next/server'
import { RunwayVideoGenerator } from '@/lib/runway-video-generator'

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const { script, productData, videoFile } = await request.json()
    
    if (!script || !productData) {
      return NextResponse.json(
        { error: 'Missing script or product data' },
        { status: 400 }
      )
    }

    console.log('🎬 Starting browser-based AI video generation for:', productData.name)

    // Create enhancement config using existing system
    const generator = new RunwayVideoGenerator()
    const enhancementResult = await generator.generateVideo({
      script,
      productData,
    })

    if (!enhancementResult.success) {
      throw new Error('Failed to create enhancement configuration')
    }

    console.log('✅ Enhancement config ready for browser processing')

    return NextResponse.json({
      success: true,
      status: 'ready_for_browser_processing',
      message: 'Ready for AI video generation in browser',
      processingId: enhancementResult.processingId,
      enhancementData: enhancementResult.enhancementData,
      estimatedTime: '30 seconds'
    })

  } catch (error) {
    console.error('❌ AI Video generation setup error:', error)
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Failed to setup AI video generation',
        success: false,
        status: 'failed'
      },
      { status: 500 }
    )
  }
}
