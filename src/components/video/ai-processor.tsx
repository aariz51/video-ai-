'use client'

import { useState, useRef } from 'react'
import { BrowserVideoProcessor } from '@/lib/browser-video-processor'

interface AIVideoProcessorProps {
  uploadedVideo: File
  script: string
  productData: any
  enhancementConfig: any
  processingId: string
  onVideoReady: (videoBlob: Blob) => void
  onProgress: (progress: number) => void
}

export default function AIVideoProcessor({
  uploadedVideo,
  script,
  productData,
  enhancementConfig,
  processingId,
  onVideoReady,
  onProgress
}: AIVideoProcessorProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string>('')
  const [currentProgress, setCurrentProgress] = useState(0)
  const processorRef = useRef<BrowserVideoProcessor | null>(null)

  const startProcessing = async () => {
    setIsProcessing(true)
    setError('')
    setCurrentProgress(0)

    // FIXED: Add proper error handling for onProgress
    try {
      if (onProgress && typeof onProgress === 'function') {
        onProgress(0)
      }
    } catch (err) {
      console.error('Error calling onProgress:', err)
    }

    try {
      console.log('🤖 Starting AI video processing in browser...')
      
      if (!processorRef.current) {
        processorRef.current = new BrowserVideoProcessor()
      }

      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setCurrentProgress((prev) => {
          const newProgress = Math.min(prev + 5, 90)
          try {
            if (onProgress && typeof onProgress === 'function') {
              onProgress(newProgress)
            }
          } catch (err) {
            console.error('Error calling onProgress:', err)
          }
          return newProgress
        })
      }, 1000)

      const processedVideoBlob = await processorRef.current.processVideo({
        videoFile: uploadedVideo,
        processingId,
        script,
        productData,
        enhancementConfig
      })

      clearInterval(progressInterval)
      setCurrentProgress(100)
      
      try {
        if (onProgress && typeof onProgress === 'function') {
          onProgress(100)
        }
      } catch (err) {
        console.error('Error calling onProgress:', err)
      }

      console.log('✅ AI video processing completed!')
      
      if (onVideoReady && typeof onVideoReady === 'function') {
        onVideoReady(processedVideoBlob)
      }
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Video processing failed')
      console.error('❌ AI video processing error:', err)
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-xl p-8 border border-white/10">
      <div className="text-center">
        <h3 className="text-white text-2xl font-bold mb-4">
          🤖 AI Video Processing
        </h3>
        
        {!isProcessing && !error && (
          <div>
            <p className="text-gray-300 mb-6">
              Ready to transform your video with professional AI enhancements
            </p>
            <button
              onClick={startProcessing}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-4 rounded-lg font-bold text-lg transition-all transform hover:scale-105 shadow-lg"
            >
              🚀 Start AI Processing
            </button>
          </div>
        )}

        {isProcessing && (
          <div>
            <div className="text-6xl mb-4 animate-pulse">🎬</div>
            <p className="text-xl text-white mb-4">Creating your professional video...</p>
            <div className="bg-white/20 rounded-full h-4 w-full max-w-md mx-auto mb-4">
              <div 
                className="bg-gradient-to-r from-purple-400 to-pink-400 h-4 rounded-full transition-all duration-300"
                style={{ width: `${currentProgress}%` }}
              ></div>
            </div>
            <p className="text-gray-300">
              Adding professional effects, overlays, and enhancements...
            </p>
          </div>
        )}

        {error && (
          <div>
            <p className="text-red-400 mb-4">❌ {error}</p>
            <button
              onClick={startProcessing}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold"
            >
              🔄 Retry Processing
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
