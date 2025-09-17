// src/app/api/videos/upload/route.ts
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const video = formData.get('video') as File
    const productData = JSON.parse(formData.get('productData') as string || '{}')
    
    if (!video) {
      return NextResponse.json({ error: 'No video file' }, { status: 400 })
    }

    // Store the video temporarily for processing
    const videoBuffer = await video.arrayBuffer()
    const videoId = `custom_${Date.now()}`
    
    // In production: Upload to cloud storage, process with AI
    // For MVP: Store reference to original video
    
    return NextResponse.json({
      success: true,
      videoId,
      message: 'Video uploaded and ready for processing'
    })
    
  } catch (error) {
    return NextResponse.json(
      { error: 'Upload failed' },
      { status: 500 }
    )
  }
}
