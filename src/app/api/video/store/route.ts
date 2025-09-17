import { NextRequest, NextResponse } from 'next/server'
import { writeFile, readFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'

interface VideoMetadata {
  originalName: string
  size: number
  type: string
  productData: any
  uploadedAt: string
}

const STORAGE_DIR = path.join(process.cwd(), '.video-storage')
const METADATA_FILE = path.join(STORAGE_DIR, 'metadata.json')

async function ensureStorageDir() {
  if (!existsSync(STORAGE_DIR)) {
    await mkdir(STORAGE_DIR, { recursive: true })
  }
}

async function loadMetadata(): Promise<{ [key: string]: VideoMetadata }> {
  try {
    if (existsSync(METADATA_FILE)) {
      const data = await readFile(METADATA_FILE, 'utf-8')
      return JSON.parse(data)
    }
  } catch (error) {
    console.error('Error loading metadata:', error)
  }
  return {}
}

async function saveMetadata(metadata: { [key: string]: VideoMetadata }) {
  try {
    await writeFile(METADATA_FILE, JSON.stringify(metadata, null, 2))
  } catch (error) {
    console.error('Error saving metadata:', error)
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureStorageDir()
    
    const formData = await request.formData()
    const video = formData.get('video') as File | null
    const processingId = formData.get('processingId') as string | null
    const productDataString = formData.get('productData') as string | null
    
    if (!video || !processingId) {
      return NextResponse.json({ 
        error: 'Missing video or processing ID'
      }, { status: 400 })
    }

    let productData: any = {}
    if (productDataString) {
      try {
        productData = JSON.parse(productDataString)
      } catch {
        productData = {}
      }
    }

    console.log('💾 Storing video to disk:', processingId)
    
    // Save video file to disk
    const arrayBuffer = await video.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const videoPath = path.join(STORAGE_DIR, `${processingId}.mp4`)
    await writeFile(videoPath, buffer)
    
    // Save metadata
    const metadata = await loadMetadata()
    metadata[processingId] = {
      originalName: video.name,
      size: video.size,
      type: video.type,
      productData,
      uploadedAt: new Date().toISOString()
    }
    await saveMetadata(metadata)

    console.log('✅ Video stored successfully to disk')
    
    return NextResponse.json({
      success: true,
      message: 'Video stored',
      processingId
    })
    
  } catch (error) {
    console.error('❌ Video storage error:', error)
    return NextResponse.json(
      { error: 'Failed to store video' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url)
    const processingId = url.searchParams.get('id')
    
    if (!processingId) {
      return NextResponse.json({ 
        error: 'Missing processing ID'
      }, { status: 400 })
    }

    console.log('🔍 Looking for video on disk:', processingId)
    
    const metadata = await loadMetadata()
    const videoMeta = metadata[processingId]
    
    if (!videoMeta) {
      console.log('❌ Video not found. Available:', Object.keys(metadata))
      return NextResponse.json({ 
        error: 'Video not found',
        processingId,
        availableVideos: Object.keys(metadata)
      }, { status: 404 })
    }

    // Read video file from disk
    const videoPath = path.join(STORAGE_DIR, `${processingId}.mp4`)
    
    if (!existsSync(videoPath)) {
      console.log('❌ Video file not found on disk:', videoPath)
      return NextResponse.json({ 
        error: 'Video file not found on disk'
      }, { status: 404 })
    }

    const buffer = await readFile(videoPath)
    console.log('✅ Serving video:', videoMeta.originalName, 'Size:', buffer.length)
    
    // Proper video streaming headers
    const range = request.headers.get('range')
    const videoSize = buffer.length
    
    if (range) {
      // Handle range requests for video streaming
      const parts = range.replace(/bytes=/, "").split("-")
      const start = parseInt(parts[0], 10)
      const end = parts[1] ? parseInt(parts[1], 10) : videoSize - 1
      const chunkSize = (end - start) + 1
      const chunk = buffer.subarray(start, end + 1)

      // Convert Buffer to Uint8Array for proper BodyInit compatibility
      const responseData = new Uint8Array(chunk)

      return new Response(responseData, {
        status: 206,
        headers: {
          'Content-Range': `bytes ${start}-${end}/${videoSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': chunkSize.toString(),
          'Content-Type': 'video/mp4',
          'Cache-Control': 'public, max-age=3600'
        }
      })
    } else {
      // Full video response - Convert Buffer to Uint8Array
      const responseData = new Uint8Array(buffer)
      
      return new Response(responseData, {
        status: 200,
        headers: {
          'Content-Type': 'video/mp4',
          'Content-Length': videoSize.toString(),
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=3600',
          'Content-Disposition': `inline; filename="${videoMeta.originalName}"`
        }
      })
    }
    
  } catch (error) {
    console.error('❌ Video retrieval error:', error)
    return NextResponse.json(
      { error: 'Failed to retrieve video' },
      { status: 500 }
    )
  }
}
