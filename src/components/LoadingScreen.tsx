import React from 'react'
import { motion } from 'framer-motion'
import { useSceneStore } from '@stores/sceneStore'

interface LoadingScreenProps {
  message?: string
  progress?: number
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({
  message,
  progress,
}) => {
  const { isLoading, loadingProgress, loadingMessage } = useSceneStore()
  
  const displayProgress = progress ?? loadingProgress
  const displayMessage = message ?? loadingMessage

  if (!isLoading && progress === undefined) {
    return null
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="loading-screen"
    >
      <div className="flex flex-col items-center space-y-6">
        {/* 3D 加载动画 */}
        <div className="relative w-16 h-16">
          <motion.div
            className="absolute inset-0 border-4 border-primary/20 rounded-full"
            animate={{ rotateY: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          />
          <motion.div
            className="absolute inset-2 border-4 border-primary/40 rounded-full"
            animate={{ rotateX: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          />
          <motion.div
            className="absolute inset-4 border-4 border-primary rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
        </div>

        {/* 加载文本 */}
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center"
        >
          <h2 className="text-xl font-semibold text-foreground mb-2">
            {displayMessage}
          </h2>
          
          {/* 进度条 */}
          {displayProgress > 0 && (
            <div className="w-64 h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-primary rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${displayProgress}%` }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              />
            </div>
          )}
          
          {/* 进度百分比 */}
          {displayProgress > 0 && (
            <motion.p
              className="text-sm text-muted-foreground mt-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              {Math.round(displayProgress)}%
            </motion.p>
          )}
        </motion.div>

        {/* 技术栈标识 */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex items-center space-x-4 text-xs text-muted-foreground"
        >
          <span className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-blue-500 rounded-full" />
            <span>React</span>
          </span>
          <span className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full" />
            <span>Three.js</span>
          </span>
          <span className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-purple-500 rounded-full" />
            <span>WebGL</span>
          </span>
        </motion.div>
      </div>
    </motion.div>
  )
}

export default LoadingScreen
