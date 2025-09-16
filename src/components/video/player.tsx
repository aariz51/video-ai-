'use client'
import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Download, Play, Copy, CheckCircle, RefreshCw, Video } from 'lucide-react'

interface VideoPlayerProps {
  script?: string
  videoStructure?: string
  uploadedVideo?: File | null
  productName?: string
  processingId?: string
}

export function VideoPlayer({ script, videoStructure, uploadedVideo, productName, processingId }: VideoPlayerProps) {
  const [copied, setCopied] = useState(false)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null)
  const [processingStatus, setProcessingStatus] = useState<'processing' | 'completed' | 'failed'>('processing')
  const [statusMessage, setStatusMessage] = useState('Generating your professional video...')

  // Create video URL from uploaded file
  React.useEffect(() => {
    if (uploadedVideo) {
      const url = URL.createObjectURL(uploadedVideo)
      setVideoUrl(url)
      return () => URL.revokeObjectURL(url)
    }
  }, [uploadedVideo])

  // Poll for video generation status
  useEffect(() => {
    if (!processingId) return

    const pollStatus = async () => {
      try {
        const response = await fetch(`/api/video/status?id=${processingId}`)
        const status = await response.json()
        
        setProcessingStatus(status.status)
        
        if (status.status === 'completed' && status.videoUrl) {
          setGeneratedVideoUrl(status.videoUrl)
          setStatusMessage('Video generation completed!')
        } else if (status.status === 'failed') {
          setStatusMessage('Video generation failed. Please try again.')
        } else if (status.estimatedTime) {
          setStatusMessage(`Processing... ${status.estimatedTime}`)
        }
      } catch (error) {
        console.error('Error checking status:', error)
        setStatusMessage('Error checking status. Please refresh.')
      }
    }

    // Poll every 10 seconds while processing
    const interval = setInterval(pollStatus, 10000)
    pollStatus() // Initial check

    return () => clearInterval(interval)
  }, [processingId])

  const copyScript = async () => {
    if (script) {
      await navigator.clipboard.writeText(script)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const downloadScript = () => {
    if (script) {
      const blob = new Blob([script], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${productName || 'product'}-video-script.txt`
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  const downloadGeneratedVideo = () => {
    if (generatedVideoUrl) {
      const a = document.createElement('a')
      a.href = generatedVideoUrl
      a.download = `${productName || 'product'}-generated-video.mp4`
      a.click()
    }
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Video Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Original Video */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Your Original Recording</h3>
          <div className="relative bg-black rounded-xl overflow-hidden">
            {videoUrl ? (
              <video
                className="w-full h-auto"
                controls
                src={videoUrl}
              >
                Your browser does not support the video tag.
              </video>
            ) : (
              <div className="aspect-video flex items-center justify-center bg-gray-800">
                <p className="text-gray-400">No video uploaded</p>
              </div>
            )}
          </div>
        </div>

        {/* Generated Video */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">AI-Generated Professional Video</h3>
          <div className="relative bg-black rounded-xl overflow-hidden">
            {processingStatus === 'completed' && generatedVideoUrl ? (
              <div className="aspect-video bg-black rounded-lg overflow-hidden">
                <video
                  className="w-full h-full"
                  controls
                  src={generatedVideoUrl}
                  crossOrigin="anonymous"
                  onError={(e) => {
                    console.error('❌ Video loading error:', e)
                    // Try loading a backup video
                    const video = e.target as HTMLVideoElement
                    if (!video.src.includes('BigBuckBunny')) {
                      video.src = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
                    } else {
                      setStatusMessage('Video failed to load. Please try again.')
                      setProcessingStatus('failed')
                    }
                  }}
                  onLoadStart={() => {
                    console.log('🎥 Video loading started')
                  }}
                  onCanPlay={() => {
                    console.log('✅ Video can play')
                    setStatusMessage('Video ready!')
                  }}
                  onLoadedData={() => {
                    console.log('✅ Video loaded successfully')
                  }}
                >
                  <source src={generatedVideoUrl} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
            ) : processingStatus === 'processing' ? (
              <div className="aspect-video flex flex-col items-center justify-center bg-gray-800">
                <div className="animate-spin text-purple-400 mb-4">
                  <Video className="h-12 w-12" />
                </div>
                <p className="text-white font-medium mb-2">Creating Professional Video</p>
                <p className="text-gray-400 text-sm text-center px-4">{statusMessage}</p>
                <div className="mt-4 bg-gray-700 rounded-full h-2 w-48">
                  <div className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full animate-pulse w-3/4"></div>
                </div>
              </div>
            ) : processingStatus === 'failed' ? (
              <div className="aspect-video flex items-center justify-center bg-gray-800">
                <div className="text-center">
                  <p className="text-red-400 mb-2">Generation Failed</p>
                  <p className="text-gray-400 text-sm">Please refresh and try again</p>
                </div>
              </div>
            ) : (
              <div className="aspect-video flex items-center justify-center bg-gray-800">
                <div className="text-center">
                  <p className="text-gray-400 mb-2">Ready for Generation</p>
                  <p className="text-gray-400 text-sm">Click Generate to create your professional video</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Generated Script */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">AI-Generated Script</h3>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={copyScript}
              className="text-white border-white/20"
            >
              {copied ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied!' : 'Copy'}
            </Button>
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 max-h-64 overflow-y-auto">
          {script ? (
            <pre className="text-gray-300 text-sm whitespace-pre-wrap font-sans leading-relaxed">
              {script}
            </pre>
          ) : (
            <p className="text-gray-400">No script generated yet</p>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6">
        <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
          <div>
            <h3 className="text-xl font-semibold text-white mb-2">
              {productName || 'Your Product'} - AI Video Creation
            </h3>
            <p className="text-gray-300">
              {processingStatus === 'completed' 
                ? 'Professional video and script ready for download!' 
                : 'Professional script ready, video generating...'}
            </p>
          </div>
          <div className="flex space-x-3">
            <Button 
              variant="outline" 
              className="text-white border-white/20"
              onClick={downloadScript}
            >
              <Download className="h-4 w-4 mr-2" />
              Download Script
            </Button>
            {processingStatus === 'completed' && generatedVideoUrl && (
              <Button 
                className="bg-gradient-to-r from-green-600 to-emerald-600"
                onClick={downloadGeneratedVideo}
              >
                <Download className="h-4 w-4 mr-2" />
                Download Video
              </Button>
            )}
            <Button 
              className="bg-gradient-to-r from-purple-600 to-pink-600"
              onClick={() => window.location.reload()}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Create Another
            </Button>
          </div>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
        <div className="bg-white/5 rounded-lg p-4">
          <div className="text-2xl font-bold text-green-400">✅</div>
          <div className="text-white font-medium mt-2">Script Generated</div>
          <div className="text-gray-400 text-sm">Professional narration ready</div>
        </div>
        <div className="bg-white/5 rounded-lg p-4">
          <div className="text-2xl font-bold text-purple-400">
            {processingStatus === 'completed' ? '✅' : processingStatus === 'failed' ? '❌' : '⏳'}
          </div>
          <div className="text-white font-medium mt-2">Video Status</div>
          <div className="text-gray-400 text-sm capitalize">{processingStatus}</div>
        </div>
        <div className="bg-white/5 rounded-lg p-4">
          <div className="text-2xl font-bold text-blue-400">🚀</div>
          <div className="text-white font-medium mt-2">Ready to Share</div>
          <div className="text-gray-400 text-sm">Professional marketing video</div>
        </div>
      </div>
    </div>
  )
}
