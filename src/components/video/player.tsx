'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'

// Dynamically import AIVideoProcessor to avoid SSR issues
const AIVideoProcessor = dynamic(() => import('./ai-processor'), {
  ssr: false
})

interface VideoPlayerProps {
  script?: string
  videoStructure?: any
  uploadedVideo?: File | null
  productName?: string
  processingId?: string
  productData?: any
  enhancementConfig?: any
}

export default function VideoPlayer({ 
  script,
  videoStructure,
  uploadedVideo,
  productName,
  processingId,
  productData,
  enhancementConfig
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [aiVideoBlob, setAiVideoBlob] = useState<Blob | null>(null)
  const [aiVideoUrl, setAiVideoUrl] = useState<string>('')
  const [processingProgress, setProcessingProgress] = useState<number>(0)
  const [showProcessor, setShowProcessor] = useState(true)
  const [isAiVideoReady, setIsAiVideoReady] = useState(false)

  // FIXED: Use useCallback to ensure stable function reference
  const handleVideoReady = useCallback((videoBlob: Blob) => {
    console.log('🎉 AI video ready!', videoBlob)
    setAiVideoBlob(videoBlob)
    
    // Create video URL for playback
    const url = URL.createObjectURL(videoBlob)
    setAiVideoUrl(url)
    setIsAiVideoReady(true)
    setShowProcessor(false)
  }, [])

  // FIXED: Use useCallback to ensure stable function reference
  const handleProgressUpdate = useCallback((progress: number) => {
    console.log('Progress update:', progress)
    setProcessingProgress(progress)
  }, [])

  const handleDownloadVideo = async () => {
    if (aiVideoBlob) {
      const url = URL.createObjectURL(aiVideoBlob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${productName || 'ai-enhanced'}-professional.webm`
      document.body.appendChild(a)
      a.click()
      URL.revokeObjectURL(url)
      document.body.removeChild(a)
    }
  }

  const handleDownloadScript = () => {
    if (script) {
      const blob = new Blob([script], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${productName || 'product'}-script.txt`
      document.body.appendChild(a)
      a.click()
      URL.revokeObjectURL(url)
      document.body.removeChild(a)
    }
  }

  // Cleanup
  useEffect(() => {
    return () => {
      if (aiVideoUrl) {
        URL.revokeObjectURL(aiVideoUrl)
      }
    }
  }, [aiVideoUrl])

  if (!processingId || !uploadedVideo) {
    return (
      <div className="text-center text-white">
        <p>❌ Missing video data for processing</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* AI Video Processor */}
      {showProcessor && uploadedVideo && (
        <AIVideoProcessor
          uploadedVideo={uploadedVideo}
          script={script || ''}
          productData={productData || {}}
          enhancementConfig={enhancementConfig || {}}
          processingId={processingId}
          onVideoReady={handleVideoReady}
          onProgress={handleProgressUpdate}
        />
      )}

      {/* AI-Enhanced Video Player */}
      {isAiVideoReady && (
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-4">
            <h3 className="text-white text-2xl font-bold mb-2">
              🤖 AI-Generated Professional Video
            </h3>
            <p className="text-gray-300">
              Your demo has been transformed with professional AI enhancements
            </p>
          </div>
          
          <div className="relative w-full aspect-video bg-gradient-to-br from-purple-900 to-blue-900 rounded-xl overflow-hidden shadow-2xl">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              controls
              preload="metadata"
              crossOrigin="anonymous"
              src={aiVideoUrl}
            >
              Your browser does not support the video tag.
            </video>

            {/* Success Badge */}
            <div className="absolute top-4 right-4">
              <div className="bg-green-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                ✅ AI Enhanced
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Script Display */}
      {script && (
        <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white text-xl font-semibold">🤖 AI-Generated Script</h3>
            <button 
              onClick={() => navigator.clipboard.writeText(script)}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
            >
              📋 Copy Script
            </button>
          </div>
          <div className="bg-gray-900/50 rounded-lg p-4 text-gray-300 whitespace-pre-wrap text-sm leading-relaxed max-h-96 overflow-y-auto">
            {script}
          </div>
        </div>
      )}

      {/* Download Section */}
      {isAiVideoReady && (
        <div className="flex flex-wrap justify-center gap-4">
          <button 
            onClick={handleDownloadVideo}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-4 rounded-lg font-bold text-lg transition-all transform hover:scale-105 shadow-lg"
          >
            🤖 Download AI-Enhanced Video
          </button>
          <button 
            onClick={handleDownloadScript}
            disabled={!script}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            📄 Download Script
          </button>
          <button 
            onClick={() => window.location.href = '/'}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            🎬 Create Another
          </button>
        </div>
      )}
    </div>
  )
}
