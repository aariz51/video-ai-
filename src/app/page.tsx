'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { VideoUpload } from '@/components/forms/upload'
import { ProductDetails } from '@/components/forms/product-details'
import { VideoPlayer } from '@/components/video/player'
import { motion } from 'framer-motion'
import { Play, Sparkles, Zap } from 'lucide-react'
export default function Home() {
  const [step, setStep] = useState(1)
  const [uploadedVideo, setUploadedVideo] = useState<File | null>(null)
  const [productInfo, setProductInfo] = useState<any>(null)
  const [aiResults, setAiResults] = useState<any>(null)
  const handleProductSubmit = (data: any) => {
    setProductInfo(data)
    setAiResults({
      ...data,
      processingId: data.processingId  // Make sure processingId is passed
    })
    setStep(3)
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <nav className="border-b border-white/10 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center space-x-2">
                <Sparkles className="h-8 w-8 text-purple-400" />
                <span className="text-2xl font-bold text-white">ProductStory.ai</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" className="text-white hover:text-purple-300">
                Sign In
              </Button>
              <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </nav>
      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-6xl font-bold text-white mb-6">
              Turn Your Product Demo Into
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                {" "}Professional Videos
              </span>
            </h1>
            <p className="text-xl text-gray-300 mb-12 max-w-3xl mx-auto">
              Upload your screen recording, describe your product, and our AI creates 
              a professional video script that converts visitors into customers.
            </p>
          </motion.div>
          {/* Demo Creator */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-6xl mx-auto bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-8"
          >
            {step === 1 && (
              <div className="space-y-6">
                <div className="flex items-center justify-center space-x-2 text-purple-400">
                  <Zap className="h-5 w-5" />
                  <span className="font-semibold">Step 1: Upload Your Demo</span>
                </div>
                <VideoUpload
                  onUpload={(file) => {
                    setUploadedVideo(file)
                    setStep(2)
                  }}
                />
              </div>
            )}
            {step === 2 && (
              <div className="space-y-6">
                <div className="flex items-center justify-center space-x-2 text-purple-400">
                  <Sparkles className="h-5 w-5" />
                  <span className="font-semibold">Step 2: Describe Your Product</span>
                </div>
                <ProductDetails
                  uploadedVideo={uploadedVideo}
                  onSubmit={handleProductSubmit}
                />
              </div>
            )}
            {step === 3 && (
              <div className="space-y-6">
                <div className="flex items-center justify-center space-x-2 text-green-400">
                  <Play className="h-5 w-5" />
                  <span className="font-semibold">Your Professional Video Script is Ready!</span>
                </div>
                <VideoPlayer
                  script={aiResults?.generatedScript}
                  videoStructure={aiResults?.videoStructure}
                  uploadedVideo={uploadedVideo}
                  productName={productInfo?.name}
                  processingId={aiResults?.processingId}  // Pass processing ID
                />
              </div>
            )}
          </motion.div>
          {/* Features */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {[
              {
                icon: "🧠",
                title: "AI Understanding",
                description: "Our AI analyzes your product and understands exactly what it does"
              },
              {
                icon: "🎬",
                title: "Professional Scripts",
                description: "Generate Hollywood-quality video scripts that convert viewers"
              },
              {
                icon: "⚡",
                title: "Instant Creation",
                description: "From upload to professional script in just 30 seconds"
              }
            ].map((feature, index) => (
              <div key={index} className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-white/10">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-300">{feature.description}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </main>
    </div>
  )
}
