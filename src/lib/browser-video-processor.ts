'use client'

export interface VideoProcessingRequest {
  videoFile: File
  processingId: string
  script: string
  productData: {
    name: string
    description: string
    features: string
    target_audience: string
    video_style: string
  }
  enhancementConfig: any
}

export class BrowserVideoProcessor {
  private canvas: HTMLCanvasElement | null = null
  private ctx: CanvasRenderingContext2D | null = null
  private video: HTMLVideoElement | null = null
  
  constructor() {
    if (typeof window !== 'undefined') {
      this.canvas = document.createElement('canvas')
      this.ctx = this.canvas.getContext('2d')
      this.video = document.createElement('video')
      if (this.video) {
        this.video.crossOrigin = 'anonymous'
        this.video.muted = true
      }
    }
  }

  async processVideo(request: VideoProcessingRequest): Promise<Blob> {
    if (!this.canvas || !this.ctx || !this.video) {
      throw new Error('Browser environment not available')
    }

    const { videoFile, script, productData, enhancementConfig } = request
    
    console.log('🎬 Starting browser-based AI video processing...')
    console.log('🎯 Product data:', productData) // Debug log
    
    return new Promise(async (resolve, reject) => {
      try {
        // Load the video
        const videoUrl = URL.createObjectURL(videoFile)
        this.video!.src = videoUrl
        
        this.video!.onloadedmetadata = async () => {
          console.log('📹 Video loaded, dimensions:', this.video!.videoWidth, 'x', this.video!.videoHeight)
          
          // Set canvas dimensions to match video
          this.canvas!.width = this.video!.videoWidth
          this.canvas!.height = this.video!.videoHeight
          
          try {
            const processedBlob = await this.createEnhancedVideo(request)
            URL.revokeObjectURL(videoUrl)
            resolve(processedBlob)
          } catch (error) {
            reject(error)
          }
        }
        
        this.video!.onerror = () => {
          reject(new Error('Failed to load video'))
        }
        
        await this.video!.load()
      } catch (error) {
        reject(error)
      }
    })
  }

  private async createEnhancedVideo(request: VideoProcessingRequest): Promise<Blob> {
    if (!this.canvas) {
      throw new Error('Canvas not available')
    }

    console.log('🎨 Creating AI-enhanced video with professional overlays...')
    
    const stream = this.canvas.captureStream(30) // 30 FPS
    const mediaRecorder = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp9'
    })
    
    const chunks: Blob[] = []
    
    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data)
      }
    }
    
    return new Promise((resolve, reject) => {
      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'video/webm' })
        console.log('✅ AI-enhanced video created! Size:', blob.size)
        resolve(blob)
      }
      
      mediaRecorder.onerror = reject
      
      // Start recording
      mediaRecorder.start()
      
      // Process the video frame by frame
      this.processVideoFrames(request, () => {
        mediaRecorder.stop()
      })
    })
  }

  private async processVideoFrames(request: VideoProcessingRequest, onComplete: () => void) {
    if (!this.video) {
      throw new Error('Video element not available')
    }

    const { productData, enhancementConfig } = request
    const duration = this.video.duration
    let currentTime = 0
    const frameRate = 30
    const frameInterval = 1 / frameRate
    
    console.log('🎯 Processing video frames with AI enhancements...')
    console.log('📊 Video duration:', duration)
    
    const processFrame = () => {
      if (currentTime >= duration) {
        onComplete()
        return
      }
      
      this.video!.currentTime = currentTime
      
      this.video!.onseeked = () => {
        if (!this.ctx || !this.canvas) return

        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
        
        // Draw the original video frame
        this.ctx.drawImage(this.video!, 0, 0, this.canvas.width, this.canvas.height)
        
        // Apply AI enhancements
        this.applyAIEnhancements(currentTime, duration, productData, enhancementConfig)
        
        currentTime += frameInterval
        
        // Process next frame
        setTimeout(processFrame, 1000 / frameRate)
      }
    }
    
    // Start processing
    this.video.currentTime = 0
    processFrame()
  }

  private applyAIEnhancements(currentTime: number, duration: number, productData: any, enhancementConfig: any) {
    if (!this.ctx || !this.canvas || !this.video) return

    // Apply professional color enhancement using canvas filters
    this.ctx.filter = 'contrast(120%) brightness(110%) saturate(115%)'
    
    // Re-draw with filters applied
    this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height)
    this.ctx.filter = 'none' // Reset filter for overlays
    
    // Add professional overlays based on timing
    this.addTitleOverlay(currentTime, productData?.name || 'Product Demo')
    this.addFeatureCallouts(currentTime, productData?.features || 'Amazing features, Great performance, User-friendly design')
    this.addCallToAction(currentTime, duration, enhancementConfig)
    this.addBrandingElements(productData?.name || 'Product Demo')
  }

  private addTitleOverlay(currentTime: number, productName: string) {
    if (!this.ctx || !this.canvas || !(currentTime >= 1 && currentTime <= 4)) return

    try {
      // Title overlay
      this.ctx.save()
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
      this.ctx.fillRect(0, 50, this.canvas.width, 80)
      
      this.ctx.fillStyle = 'white'
      this.ctx.font = 'bold 48px Arial, sans-serif'
      this.ctx.textAlign = 'center'
      this.ctx.fillText(productName || 'Product Demo', this.canvas.width / 2, 110)
      
      // Add glow effect
      this.ctx.shadowColor = '#3B82F6'
      this.ctx.shadowBlur = 20
      this.ctx.fillText(productName || 'Product Demo', this.canvas.width / 2, 110)
      this.ctx.restore()
    } catch (error) {
      console.error('Error adding title overlay:', error)
    }
  }

  private addFeatureCallouts(currentTime: number, features: string) {
    if (!this.ctx || !this.canvas) return

    try {
      // FIXED: Add null/undefined checks and default fallback
      const safeFeatures = features || 'Amazing features, Great performance, User-friendly design'
      const featureList = safeFeatures.split(',').map(f => f.trim()).slice(0, 3)
      
      console.log('🎨 Adding feature callouts:', featureList) // Debug log
      
      featureList.forEach((feature, index) => {
        const startTime = 8 + (index * 5)
        const endTime = startTime + 4
        
        if (currentTime >= startTime && currentTime <= endTime && feature) {
          this.ctx!.save()
          
          // Feature callout box
          const y = 100 + (index * 60)
          this.ctx!.fillStyle = 'rgba(59, 130, 246, 0.8)'
          this.ctx!.fillRect(50, y, this.canvas!.width - 100, 50)
          
          // Feature text
          this.ctx!.fillStyle = 'white'
          this.ctx!.font = 'bold 24px Arial, sans-serif'
          this.ctx!.textAlign = 'left'
          this.ctx!.fillText(`✓ ${feature}`, 70, y + 32)
          
          this.ctx!.restore()
        }
      })
    } catch (error) {
      console.error('Error adding feature callouts:', error)
    }
  }

  private addCallToAction(currentTime: number, duration: number, enhancementConfig: any) {
    if (!this.ctx || !this.canvas) return

    try {
      const ctaStart = Math.max(duration - 6, 25)
      
      if (currentTime >= ctaStart) {
        this.ctx.save()
        
        // CTA background
        const ctaY = this.canvas.height - 120
        const gradient = this.ctx.createLinearGradient(0, ctaY, this.canvas.width, ctaY + 60)
        gradient.addColorStop(0, '#8B5CF6')
        gradient.addColorStop(1, '#EC4899')
        
        this.ctx.fillStyle = gradient
        this.ctx.fillRect(this.canvas.width / 4, ctaY, this.canvas.width / 2, 60)
        
        // CTA text
        this.ctx.fillStyle = 'white'
        this.ctx.font = 'bold 32px Arial, sans-serif'
        this.ctx.textAlign = 'center'
        const ctaText = enhancementConfig?.enhancementConfig?.callToAction || 'Try Now!'
        this.ctx.fillText(ctaText, this.canvas.width / 2, ctaY + 40)
        
        this.ctx.restore()
      }
    } catch (error) {
      console.error('Error adding call to action:', error)
    }
  }

  private addBrandingElements(productName: string) {
    if (!this.ctx || !this.canvas) return

    try {
      // Add subtle branding watermark
      this.ctx.save()
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
      this.ctx.font = '14px Arial, sans-serif'
      this.ctx.textAlign = 'right'
      this.ctx.fillText(productName || 'Product Demo', this.canvas.width - 20, 30)
      this.ctx.restore()
    } catch (error) {
      console.error('Error adding branding elements:', error)
    }
  }
}
