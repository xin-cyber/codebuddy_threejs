import { useState, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSceneStore } from '@stores/sceneStore'
import type { ModelData, ModelUploadProgress } from '@types/index'

interface UploadOptions {
  onProgress?: (progress: ModelUploadProgress) => void
  onSuccess?: (model: ModelData) => void
  onError?: (error: Error) => void
}

interface ModelValidationResult {
  isValid: boolean
  error?: string
  metadata?: {
    vertices: number
    faces: number
    materials: number
    animations: string[]
  }
}

// 模拟文件上传API
const uploadModelFile = async (
  file: File,
  onProgress?: (progress: ModelUploadProgress) => void
): Promise<ModelData> => {
  return new Promise((resolve, reject) => {
    // 模拟上传进度
    let progress = 0
    const interval = setInterval(() => {
      progress += Math.random() * 15
      if (progress > 100) progress = 100

      onProgress?.({
        loaded: (progress / 100) * file.size,
        total: file.size,
        percentage: progress,
      })

      if (progress >= 100) {
        clearInterval(interval)
        
        // 模拟服务器响应
        setTimeout(() => {
          const model: ModelData = {
            id: `model-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name: file.name.replace(/\.[^/.]+$/, ''),
            url: URL.createObjectURL(file),
            type: file.name.split('.').pop()?.toLowerCase() as any,
            size: file.size,
            thumbnail: '', // 在实际应用中，这里会是生成的缩略图URL
            metadata: {
              vertices: Math.floor(Math.random() * 50000) + 1000,
              faces: Math.floor(Math.random() * 25000) + 500,
              materials: Math.floor(Math.random() * 10) + 1,
              animations: generateRandomAnimations(),
            },
          }
          resolve(model)
        }, 500)
      }
    }, 100)
  })
}

// 生成随机动画名称
const generateRandomAnimations = (): string[] => {
  const animationNames = [
    'idle', 'walk', 'run', 'jump', 'attack', 'defend',
    'dance', 'wave', 'sit', 'stand', 'fly', 'swim'
  ]
  
  const count = Math.floor(Math.random() * 4) // 0-3个动画
  const animations: string[] = []
  
  for (let i = 0; i < count; i++) {
    const randomName = animationNames[Math.floor(Math.random() * animationNames.length)]
    if (!animations.includes(randomName)) {
      animations.push(randomName)
    }
  }
  
  return animations
}

// 验证模型文件
const validateModelFile = async (file: File): Promise<ModelValidationResult> => {
  return new Promise((resolve) => {
    const extension = file.name.split('.').pop()?.toLowerCase()
    const supportedFormats = ['gltf', 'glb', 'fbx', 'obj']
    
    if (!extension || !supportedFormats.includes(extension)) {
      resolve({
        isValid: false,
        error: `不支持的文件格式: ${extension}。支持的格式: ${supportedFormats.join(', ')}`,
      })
      return
    }
    
    if (file.size > 100 * 1024 * 1024) { // 100MB limit
      resolve({
        isValid: false,
        error: '文件大小超过100MB限制',
      })
      return
    }
    
    // 模拟文件内容验证
    setTimeout(() => {
      resolve({
        isValid: true,
        metadata: {
          vertices: Math.floor(Math.random() * 50000) + 1000,
          faces: Math.floor(Math.random() * 25000) + 500,
          materials: Math.floor(Math.random() * 10) + 1,
          animations: generateRandomAnimations(),
        },
      })
    }, 200)
  })
}

// 获取用户的模型列表
const fetchUserModels = async (): Promise<ModelData[]> => {
  // 模拟API调用
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([])
    }, 500)
  })
}

// 删除模型
const deleteModel = async (modelId: string): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve()
    }, 300)
  })
}

export const useModelUpload = (options: UploadOptions = {}) => {
  const queryClient = useQueryClient()
  const { addModel, removeModel, setLoading, setLoadingProgress } = useSceneStore()
  
  const [uploadProgress, setUploadProgress] = useState<Record<string, ModelUploadProgress>>({})
  const [validationResults, setValidationResults] = useState<Record<string, ModelValidationResult>>({})

  // 获取模型列表
  const { data: models = [], isLoading: isLoadingModels } = useQuery({
    queryKey: ['models'],
    queryFn: fetchUserModels,
    staleTime: 5 * 60 * 1000, // 5分钟
  })

  // 文件验证
  const validateFile = useCallback(async (file: File): Promise<ModelValidationResult> => {
    const fileKey = `${file.name}-${file.size}`
    
    try {
      const result = await validateModelFile(file)
      setValidationResults(prev => ({ ...prev, [fileKey]: result }))
      return result
    } catch (error) {
      const result = {
        isValid: false,
        error: error instanceof Error ? error.message : '验证失败',
      }
      setValidationResults(prev => ({ ...prev, [fileKey]: result }))
      return result
    }
  }, [])

  // 上传mutation
  const uploadMutation = useMutation({
    mutationFn: (file: File) => {
      const fileKey = `${file.name}-${file.size}`
      
      return uploadModelFile(file, (progress) => {
        setUploadProgress(prev => ({ ...prev, [fileKey]: progress }))
        options.onProgress?.(progress)
      })
    },
    onSuccess: (model) => {
      addModel(model)
      queryClient.invalidateQueries({ queryKey: ['models'] })
      options.onSuccess?.(model)
    },
    onError: (error) => {
      console.error('模型上传失败:', error)
      options.onError?.(error as Error)
    },
    onSettled: () => {
      setLoading(false)
    },
  })

  // 删除mutation
  const deleteMutation = useMutation({
    mutationFn: deleteModel,
    onSuccess: (_, modelId) => {
      removeModel(modelId)
      queryClient.invalidateQueries({ queryKey: ['models'] })
    },
    onError: (error) => {
      console.error('模型删除失败:', error)
    },
  })

  // 批量上传
  const uploadMultipleFiles = useCallback(async (files: File[]) => {
    setLoading(true)
    setLoadingProgress(0, '开始上传模型...')

    const results = []
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      
      try {
        setLoadingProgress(
          (i / files.length) * 100,
          `上传中: ${file.name} (${i + 1}/${files.length})`
        )

        // 验证文件
        const validation = await validateFile(file)
        if (!validation.isValid) {
          throw new Error(validation.error)
        }

        // 上传文件
        const model = await uploadMutation.mutateAsync(file)
        results.push({ success: true, model, file })
        
      } catch (error) {
        console.error(`文件 ${file.name} 上传失败:`, error)
        results.push({ 
          success: false, 
          error: error instanceof Error ? error.message : '上传失败',
          file 
        })
      }
    }

    setLoadingProgress(100, '上传完成')
    setLoading(false)
    
    return results
  }, [uploadMutation, validateFile, setLoading, setLoadingProgress])

  // 清理上传进度
  const clearProgress = useCallback(() => {
    setUploadProgress({})
    setValidationResults({})
  }, [])

  return {
    // 数据
    models,
    uploadProgress,
    validationResults,
    
    // 状态
    isLoading: isLoadingModels,
    isUploading: uploadMutation.isPending,
    isDeleting: deleteMutation.isPending,
    
    // 操作
    uploadFile: uploadMutation.mutate,
    uploadFileAsync: uploadMutation.mutateAsync,
    uploadMultipleFiles,
    deleteModel: deleteMutation.mutate,
    validateFile,
    clearProgress,
    
    // 错误
    uploadError: uploadMutation.error,
    deleteError: deleteMutation.error,
  }
}

// Hook for getting file type information
export const useFileTypeInfo = () => {
  const getFileTypeInfo = useCallback((filename: string) => {
    const extension = filename.split('.').pop()?.toLowerCase()
    
    const typeInfo = {
      gltf: {
        name: 'glTF',
        description: 'GL传输格式，支持动画、材质、纹理',
        color: '#3b82f6',
        icon: '🎭',
      },
      glb: {
        name: 'glTF Binary',
        description: 'glTF的二进制版本，单文件包含所有资源',
        color: '#10b981',
        icon: '📦',
      },
      fbx: {
        name: 'Autodesk FBX',
        description: 'Autodesk交换格式，支持复杂动画',
        color: '#f59e0b',
        icon: '🎬',
      },
      obj: {
        name: 'Wavefront OBJ',
        description: '简单几何格式，不支持动画',
        color: '#8b5cf6',
        icon: '🔺',
      },
    }
    
    return typeInfo[extension as keyof typeof typeInfo] || {
      name: '未知格式',
      description: '不支持的文件格式',
      color: '#6b7280',
      icon: '❓',
    }
  }, [])
  
  return { getFileTypeInfo }
}
