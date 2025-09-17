'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Sparkles, Video } from 'lucide-react'

const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  description: z.string().min(10, 'Please provide a detailed description'),
  features: z.string().min(5, 'List key features'),
  target_audience: z.string().min(5, 'Describe your target audience'),
  video_style: z.enum(['professional', 'casual', 'animated', 'minimal'])
})

type ProductFormData = z.infer<typeof productSchema>

interface ProductDetailsProps {
  onSubmit: (data: ProductFormData & { generatedScript?: string, processingId?: string }) => void
  uploadedVideo?: File | null
}

export function ProductDetails({ onSubmit, uploadedVideo }: ProductDetailsProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingStep, setProcessingStep] = useState('')
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema)
  })

  const handleFormSubmit = async (data: ProductFormData) => {
    if (!uploadedVideo) {
      setError('Please upload a video first')
      return
    }

    setIsProcessing(true)
    setError(null)
    
    try {
      // Step 1: Generate script
      setProcessingStep('Generating professional script with AI...')
      
      const scriptResponse = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productData: data,
          videoInfo: {
            name: uploadedVideo.name,
            size: uploadedVideo.size,
            type: uploadedVideo.type
          }
        }),
      })

      if (!scriptResponse.ok) {
        throw new Error('Failed to generate script')
      }

      const scriptResult = await scriptResponse.json()
      
      // Step 2: Store the video and start enhancement
      setProcessingStep('Uploading and analyzing your TweetX video...')

      // CREATE THE PROCESSING ID FIRST
      const timestamp = Date.now()
      const randomId = Math.random().toString(36).substring(2, 9)
      const productName = data.name.toLowerCase().replace(/\s+/g, '_')
      const processingId = `${productName}_${timestamp}_${randomId}`

      // First, store the uploaded video with THIS processing ID
      const formData = new FormData()
      formData.append('video', uploadedVideo)
      formData.append('processingId', processingId)  // Use the SAME ID
      formData.append('productData', JSON.stringify(data))

      const storeResponse = await fetch('/api/video/store', {
        method: 'POST',
        body: formData
      })

      if (!storeResponse.ok) {
        throw new Error('Failed to store video')
      }

      // Now start video enhancement with THE SAME processing ID
      const videoResponse = await fetch('/api/video/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          script: scriptResult.script,
          productData: {
            ...data,
            existingProcessingId: processingId  // Pass the SAME ID
          },
          videoFile: {
            name: uploadedVideo.name,
            size: uploadedVideo.size,
            type: uploadedVideo.type
          }
        }),
      })
      
      if (!videoResponse.ok) {
        throw new Error('Failed to start video generation')
      }

      // Return with the SAME processing ID
      onSubmit({
        ...data,
        generatedScript: scriptResult.script,
        processingId  // This will now match the stored video ID
      })
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsProcessing(false)
    }
  }

  if (isProcessing) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin text-purple-400 mb-4">
          <Video className="h-12 w-12 mx-auto" />
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">
          Creating Your Professional Video...
        </h3>
        <p className="text-gray-400 mb-4">
          {processingStep}
        </p>
        <div className="mt-6 bg-gray-800 rounded-full h-2 max-w-md mx-auto">
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full animate-pulse w-3/4"></div>
        </div>
        <p className="text-sm text-gray-500 mt-4">
          This may take 2-3 minutes for best results...
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Product Name
          </label>
          <Input
            {...register('name')}
            placeholder="e.g., TweetX Pro"
            className="bg-gray-800 border-gray-700 text-white"
          />
          {errors.name && (
            <p className="text-red-400 text-sm mt-1">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Video Style
          </label>
          <select
            {...register('video_style')}
            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white"
          >
            <option value="professional">Professional</option>
            <option value="casual">Casual</option>
            <option value="animated">Animated</option>
            <option value="minimal">Minimal</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Product Description
        </label>
        <Textarea
          {...register('description')}
          placeholder="TweetX is a personal writing assistant for X/Twitter that helps users create engaging posts and replies..."
          rows={4}
          className="bg-gray-800 border-gray-700 text-white"
        />
        {errors.description && (
          <p className="text-red-400 text-sm mt-1">{errors.description.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Key Features
        </label>
        <Textarea
          {...register('features')}
          placeholder="Auto post generator, Personal writing assistant, Reply generation, AI-powered content..."
          rows={3}
          className="bg-gray-800 border-gray-700 text-white"
        />
        {errors.features && (
          <p className="text-red-400 text-sm mt-1">{errors.features.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Target Audience
        </label>
        <Input
          {...register('target_audience')}
          placeholder="Content creators, social media managers, entrepreneurs..."
          className="bg-gray-800 border-gray-700 text-white"
        />
        {errors.target_audience && (
          <p className="text-red-400 text-sm mt-1">{errors.target_audience.message}</p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
      >
        <Video className="h-4 w-4 mr-2" />
        Generate Professional Video with AI
      </Button>
    </form>
  )
}
