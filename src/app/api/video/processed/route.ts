import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'

const STORAGE_DIR = path.join(process.cwd(), '.video-storage')

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url)
    const processingId = url.searchParams.get('id')
    
    if (!processingId) {
      return NextResponse.json({ 
        error: 'Missing processing ID'
      }, { status: 400 })
    }

    console.log('🎬 Serving REAL AI-generated video for:', processingId)

    // Look for the actual AI-processed video first
    const aiVideoPath = path.join(STORAGE_DIR, `${processingId}_professional.mp4`)
    const originalVideoPath = path.join(STORAGE_DIR, `${processingId}.mp4`)
    
    let videoPath: string
    let isAIGenerated = false

    if (existsSync(aiVideoPath)) {
      videoPath = aiVideoPath
      isAIGenerated = true
      console.log('✅ Serving AI-enhanced professional video')
    } else if (existsSync(originalVideoPath)) {
      videoPath = originalVideoPath
      console.log('⚠️ AI video not ready, serving original with note')
    } else {
      console.log('❌ No video found for processing ID:', processingId)
      return NextResponse.json({ 
        error: 'Video not found'
      }, { status: 404 })
    }

    const buffer = await readFile(videoPath)
    const videoSize = buffer.length
    
    console.log(`📹 Serving ${isAIGenerated ? 'AI-GENERATED' : 'ORIGINAL'} video. Size:`, videoSize)
    
    // Handle range requests for video streaming
    const range = request.headers.get('range')
    
    if (range) {
      const parts = range.replace(/bytes=/, "").split("-")
      const start = parseInt(parts[0], 10)
      const end = parts[1] ? parseInt(parts[1], 10) : videoSize - 1
      const chunkSize = (end - start) + 1
      const chunk = buffer.subarray(start, end + 1)

      const responseData = new Uint8Array(chunk)

      return new Response(responseData, {
        status: 206,
        headers: {
          'Content-Range': `bytes ${start}-${end}/${videoSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': chunkSize.toString(),
          'Content-Type': 'video/mp4',
          'Cache-Control': 'public, max-age=3600',
          'X-Enhanced-Video': isAIGenerated ? 'true' : 'processing',
          'X-Video-Type': isAIGenerated ? 'ai-generated' : 'original'
        }
      })
    } else {
      const responseData = new Uint8Array(buffer)
      
      return new Response(responseData, {
        status: 200,
        headers: {
          'Content-Type': 'video/mp4',
          'Content-Length': videoSize.toString(),
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=3600',
          'X-Enhanced-Video': isAIGenerated ? 'true' : 'processing',
          'X-Video-Type': isAIGenerated ? 'ai-generated' : 'original',
          'Content-Disposition': `inline; filename="${isAIGenerated ? 'ai-enhanced-' : 'original-'}${processingId}.mp4"`
        }
      })
    }
    
  } catch (error) {
    console.error('❌ Processed video error:', error)
    return NextResponse.json(
      { error: 'Failed to serve processed video' },
      { status: 500 }
    )
  }
}
