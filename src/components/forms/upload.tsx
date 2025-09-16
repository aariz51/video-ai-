'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, Video, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface VideoUploadProps {
  onUpload: (file: File) => void
}

export function VideoUpload({ onUpload }: VideoUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      setSelectedFile(file)
      const url = URL.createObjectURL(file)
      setPreview(url)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'video/*': ['.mp4', '.mov', '.avi', '.mkv']
    },
    maxSize: 100 * 1024 * 1024, // 100MB
    multiple: false
  })

  const handleUpload = () => {
    if (selectedFile) {
      onUpload(selectedFile)
    }
  }

  const removeFile = () => {
    setSelectedFile(null)
    if (preview) {
      URL.revokeObjectURL(preview)
      setPreview(null)
    }
  }

  return (
    <div className="w-full">
      {!selectedFile ? (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
            isDragActive
              ? 'border-purple-400 bg-purple-400/10'
              : 'border-gray-600 hover:border-purple-400 hover:bg-purple-400/5'
          }`}
        >
          <input {...getInputProps()} />
          <Video className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          {isDragActive ? (
            <p className="text-purple-400 text-lg">Drop your video here...</p>
          ) : (
            <>
              <p className="text-white text-lg mb-2">
                Drag & drop your product demo video here
              </p>
              <p className="text-gray-400 mb-4">
                or click to select from your computer
              </p>
              <p className="text-sm text-gray-500">
                Supports MP4, MOV, AVI up to 100MB
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-gray-800 rounded-xl p-6">
            <div className="flex items-start space-x-4">
              <Video className="h-8 w-8 text-purple-400 mt-1" />
              <div className="flex-1">
                <h3 className="text-white font-medium">{selectedFile.name}</h3>
                <p className="text-gray-400 text-sm">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </p>
                {preview && (
                  <video
                    src={preview}
                    className="w-full max-w-md h-48 object-cover rounded-lg mt-4"
                    controls
                  />
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={removeFile}
                className="text-gray-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <Button
            onClick={handleUpload}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            <Upload className="h-4 w-4 mr-2" />
            Process Video with AI
          </Button>
        </div>
      )}
    </div>
  )
}
