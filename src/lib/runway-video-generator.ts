import { ProfessionalVideoProcessor } from './video-processor';

export interface VideoGenerationRequest {
  script: string;
  productData: {
    name: string;
    description: string;
    features: string;
    target_audience: string;
    video_style: string;
    existingProcessingId?: string;
  };
}

export interface VideoGenerationResult {
  success: boolean;
  videoUrl?: string;
  enhancementData?: any;
  status: 'processing' | 'completed' | 'failed';
  processingId: string;
  estimatedTime?: string;
  error?: string;
}

export class RunwayVideoGenerator {
  private processor: ProfessionalVideoProcessor;

  constructor() {
    this.processor = new ProfessionalVideoProcessor();
  }

  async generateVideo(request: VideoGenerationRequest): Promise<VideoGenerationResult> {
    try {
      console.log('🎬 Starting professional video enhancement for:', request.productData.name);
      
      const processingId = request.productData.existingProcessingId || 
        `${request.productData.name.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

      console.log('🎨 Generating professional enhancement configuration...');
      console.log('   ✨ Adding dynamic title overlays');
      console.log('   🎬 Creating smooth transitions');
      console.log('   🎨 Applying color enhancement');
      console.log('   📢 Adding feature highlights');
      console.log('   🚀 Creating call-to-action elements');

      // Create professional video enhancement metadata
      const enhancementData = await this.processor.createProfessionalVideo(processingId, {
        script: request.script,
        productData: request.productData,
        transitionStyle: 'professional',
        addBranding: true,
        addMusic: true,
        colorGrading: request.productData.video_style === 'professional' ? 'professional' : 'vibrant'
      });

      // Save enhancement configuration
      await this.saveEnhancementConfig(processingId, enhancementData);

      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      const videoUrl = `${baseUrl}/api/video/processed?id=${processingId}`;

      console.log('✅ Professional video enhancement ready!');

      return {
        success: true,
        status: 'completed',
        processingId,
        videoUrl,
        enhancementData,
        estimatedTime: 'Complete!'
      };

    } catch (error) {
      console.error('❌ Professional video enhancement failed:', error);
      return {
        success: false,
        status: 'failed',
        processingId: '',
        error: error instanceof Error ? error.message : 'Video processing failed'
      };
    }
  }

  private async saveEnhancementConfig(processingId: string, config: any): Promise<void> {
    // Save enhancement configuration for the video player
    try {
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      const response = await fetch(`${baseUrl}/api/video/enhancement`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          processingId,
          config
        })
      });

      if (!response.ok) {
        console.warn('⚠️ Failed to save enhancement config:', response.status, response.statusText);
      } else {
        console.log('✅ Enhancement config saved successfully');
      }
    } catch (error) {
      console.warn('⚠️ Enhancement config save error:', error);
    }
  }

  async getProcessingStatus(processingId: string): Promise<VideoGenerationResult> {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const videoUrl = `${baseUrl}/api/video/processed?id=${processingId}`;
    
    return {
      success: true,
      status: 'completed',
      processingId,
      videoUrl
    };
  }
}
