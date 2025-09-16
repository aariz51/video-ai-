import { NextRequest, NextResponse } from 'next/server'
import { RunwayVideoGenerator } from '@/lib/runway-video-generator'

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url)
    const processingId = searchParams.get('id')
    
    if (!processingId) {
      return NextResponse.json(
        { error: 'Missing processing ID' },
        { status: 400 }
      )
    }

    const generator = new RunwayVideoGenerator()
    const status = await generator.getProcessingStatus(processingId)
    
    return NextResponse.json(status)

  } catch (error) {
    console.error('Status check error:', error)
    return NextResponse.json(
      { error: 'Failed to check status' },
      { status: 500 }
    )
  }
}
