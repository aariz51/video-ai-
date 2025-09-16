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

    console.log('🎬 Starting video generation for:', productData.name)

    // Use the real video generator
    const generator = new RunwayVideoGenerator()
    
    const result = await generator.generateVideo({
      script,
      productData,
      // Note: We can't pass the actual file through JSON
      // In production, you'd upload the file first
    })

    console.log('🎬 Video generation result:', result)

    if (result.success) {
      return NextResponse.json({
        success: true,
        status: result.status,
        message: result.status === 'completed' 
          ? 'Video generation completed!' 
          : 'Video generation started',
        estimatedTime: result.estimatedTime || '30 seconds',
        processingId: result.processingId,
        videoUrl: result.videoUrl
      })
    } else {
      throw new Error(result.error || 'Video generation failed')
    }

  } catch (error) {
    console.error('❌ Video generation error:', error)
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Failed to generate video',
        success: false,
        status: 'failed'
      },
      { status: 500 }
    )
  }
}
