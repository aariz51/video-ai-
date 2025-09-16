import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const videoId = params.id
    
    console.log('🎥 Serving video:', videoId)
    
    // For MVP: Use a direct working video URL
    const workingVideoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
    
    // Method 1: Direct redirect (most reliable)
    return NextResponse.redirect(workingVideoUrl, 302)

  } catch (error) {
    console.error('❌ Error serving video:', error)
    
    // Fallback: Return a working video URL as JSON
    return NextResponse.json({
      success: false,
      error: 'Video not found',
      fallbackUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
    }, { status: 404 })
  }
}
