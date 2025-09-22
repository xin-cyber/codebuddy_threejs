import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, File, X, Check, AlertCircle } from 'lucide-react'
import { useSceneStore } from '@stores/sceneStore'
import type { ModelData } from '@types/index'

interface FileUploaderProps {
  onUpload?: (files: File[]) => void
  accept?: string[]
  maxSize?: number
  multiple?: boolean
  className?: string
}

interface UploadProgress {
  file: File
  progress: number
  status: 'uploading' | 'success' | 'error'
  error?: string
}

const FileUploader: React.FC<FileUploaderProps> = ({
  onUpload,
  accept = ['.gltf', '.glb', '.fbx', '.obj'],
  maxSize = 50 * 1024 * 1024, // 50MB
  multiple = true,
  className = '',
}) => {
  const { addModel, setLoading, setLoadingProgress } = useSceneStore()
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([])
  const [isDragActive, setIsDragActive] = useState(false)

  // 处理文件上传
  const handleFileUpload = useCallback(async (files: File[]) => {
    if (!files.length) return

    setLoading(true)
    const progressList: UploadProgress[] = files.map(file => ({
      file,
      progress: 0,
      status: 'uploading' as const,
    }))
    setUploadProgress(progressList)

    try {
      // 模拟上传过程
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        
        // 创建URL用于预览
        const url = URL.createObjectURL(file)
        
        // 模拟上传进度
        for (let progress = 0; progress <= 100; progress += 10) {
          await new Promise(resolve => setTimeout(resolve, 100))
          
          setUploadProgress(prev => 
            prev.map((item, index) => 
              index === i ? { ...item, progress } : item
            )
          )
          
          setLoadingProgress(
            ((i * 100 + progress) / (files.length * 100)) * 100,
            `上传文件 ${i + 1}/${files.length}: ${file.name}`
          )
        }

        // 创建模型数据
        const modelData: ModelData = {
          id: `model-${Date.now()}-${i}`,
          name: file.name.replace(/\.[^/.]+$/, ''),
          url,
          type: file.name.split('.').pop()?.toLowerCase() as any,
          size: file.size,
          metadata: {
            vertices: Math.floor(Math.random() * 10000),
            faces: Math.floor(Math.random() * 5000),
            materials: Math.floor(Math.random() * 10) + 1,
            animations: [],
          },
        }

        // 添加到场景
        addModel(modelData)
        
        // 标记为成功
        setUploadProgress(prev => 
          prev.map((item, index) => 
            index === i ? { ...item, status: 'success' as const } : item
          )
        )
      }

      // 调用回调
      onUpload?.(files)

    } catch (error) {
      console.error('文件上传失败:', error)
      
      setUploadProgress(prev => 
        prev.map(item => ({
          ...item,
          status: 'error' as const,
          error: error instanceof Error ? error.message : '上传失败',
        }))
      )
    } finally {
      setLoading(false)
      
      // 3秒后清除进度
      setTimeout(() => {
        setUploadProgress([])
      }, 3000)
    }
  }, [addModel, onUpload, setLoading, setLoadingProgress])

  // 配置拖拽上传
  const { getRootProps, getInputProps, isDragActive: dropzoneDragActive } = useDropzone({
    onDrop: handleFileUpload,
    accept: accept.reduce((acc, ext) => {
      acc[`model/${ext.replace('.', '')}`] = [ext]
      return acc
    }, {} as Record<string, string[]>),
    maxSize,
    multiple,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
  })

  const dragActive = isDragActive || dropzoneDragActive

  return (
    <div className={`space-y-4 ${className}`}>
      {/* 上传区域 */}
      <div
        {...getRootProps()}
        className={`upload-zone ${dragActive ? 'drag-over' : ''}`}
      >
        <input {...getInputProps()} />
        
        <motion.div
          initial={{ scale: 1 }}
          animate={{ scale: dragActive ? 1.05 : 1 }}
          className="flex flex-col items-center space-y-4"
        >
          <motion.div
            animate={{ 
              rotate: dragActive ? 180 : 0,
              scale: dragActive ? 1.2 : 1,
            }}
            transition={{ duration: 0.3 }}
          >
            <Upload className="w-12 h-12 text-muted-foreground" />
          </motion.div>
          
          <div className="text-center">
            <p className="text-lg font-medium text-foreground">
              {dragActive ? '释放文件以上传' : '拖拽文件到此处或点击上传'}
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              支持格式: {accept.join(', ')} | 最大文件大小: {Math.round(maxSize / 1024 / 1024)}MB
            </p>
          </div>
        </motion.div>
      </div>

      {/* 上传进度 */}
      <AnimatePresence>
        {uploadProgress.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-2"
          >
            {uploadProgress.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="ui-panel p-3"
              >
                <div className="flex items-center space-x-3">
                  {/* 文件图标 */}
                  <div className="flex-shrink-0">
                    {item.status === 'uploading' && (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        <File className="w-5 h-5 text-primary" />
                      </motion.div>
                    )}
                    {item.status === 'success' && (
                      <Check className="w-5 h-5 text-green-500" />
                    )}
                    {item.status === 'error' && (
                      <AlertCircle className="w-5 h-5 text-red-500" />
                    )}
                  </div>

                  {/* 文件信息 */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {item.file.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {(item.file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>

                  {/* 进度或状态 */}
                  <div className="flex-shrink-0">
                    {item.status === 'uploading' && (
                      <div className="w-16 text-xs text-right text-muted-foreground">
                        {item.progress}%
                      </div>
                    )}
                    {item.status === 'success' && (
                      <div className="text-xs text-green-500">完成</div>
                    )}
                    {item.status === 'error' && (
                      <div className="text-xs text-red-500">失败</div>
                    )}
                  </div>
                </div>

                {/* 进度条 */}
                {item.status === 'uploading' && (
                  <div className="mt-2 w-full h-1 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-primary rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${item.progress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                )}

                {/* 错误信息 */}
                {item.status === 'error' && item.error && (
                  <p className="mt-2 text-xs text-red-500">{item.error}</p>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default FileUploader
