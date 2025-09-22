import React, { useState, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Home, 
  Upload, 
  Play, 
  Pause, 
  RotateCcw, 
  Eye,
  EyeOff,
  Settings,
  Trash2
} from 'lucide-react'
import Scene from '@components/Scene'
import ModelLoader from '@components/ModelLoader'
import FileUploader from '@components/FileUploader'
import { useSceneStore } from '@stores/sceneStore'

// 场景选择选项组件
interface SceneOptionProps {
  id: string
  title: string
  description: string
  icon: string
  color: 'blue' | 'pink'
  isLoading: boolean
  isSelected?: boolean
  onSelect: () => void
}

const SceneOption: React.FC<SceneOptionProps> = ({
  title,
  description,
  icon,
  color,
  isLoading,
  isSelected = false,
  onSelect,
}) => {
  const colorClasses = {
    blue: {
      bg: 'bg-blue-500/10',
      text: 'text-blue-500',
      border: 'border-blue-500/20 hover:border-blue-500/40',
      selectedBorder: 'border-blue-500 bg-blue-500/5',
      loading: 'bg-blue-500',
    },
    pink: {
      bg: 'bg-pink-500/10',
      text: 'text-pink-500',
      border: 'border-pink-500/20 hover:border-pink-500/40',
      selectedBorder: 'border-pink-500 bg-pink-500/5',
      loading: 'bg-pink-500',
    },
  }

  const colors = colorClasses[color]

  return (
    <motion.button
      onClick={onSelect}
      disabled={isLoading}
      whileHover={!isLoading ? { scale: 1.02 } : {}}
      whileTap={!isLoading ? { scale: 0.98 } : {}}
      className={`w-full p-4 rounded-lg border transition-all duration-300 ${
        isSelected ? colors.selectedBorder : colors.border
      } ${
        isLoading ? 'opacity-70 cursor-not-allowed' : 'hover:shadow-md'
      }`}
    >
      <div className="flex items-center space-x-4">
        <div className={`w-12 h-12 ${colors.bg} rounded-lg flex items-center justify-center text-xl`}>
          {isLoading ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className={`w-6 h-6 border-2 border-transparent border-t-current rounded-full ${colors.text}`}
            />
          ) : (
            <span>{icon}</span>
          )}
        </div>
        
        <div className="flex-1 text-left">
          <h5 className="font-medium text-foreground">{title}</h5>
          <p className="text-sm text-muted-foreground">{description}</p>
          
          {isLoading && (
            <div className="mt-2">
              <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                <motion.div
                  className={`h-full ${colors.loading} rounded-full`}
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 2, ease: "easeInOut" }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">加载中...</p>
            </div>
          )}
        </div>
      </div>
    </motion.button>
  )
}

const ModelViewerPage: React.FC = () => {
  const {
    models,
    selectedModel,
    activeAnimation,
    selectModel,
    setActiveAnimation,
    removeModel,
    addModel,
    ui,
    toggleControlPanel,
    toggleModelLibrary,
    resetCamera,
  } = useSceneStore()

  const [controlsVisible, setControlsVisible] = useState(true)
  const [sceneLoading, setSceneLoading] = useState<string | null>(null)
  const [showBasicGeometry, setShowBasicGeometry] = useState(true) // 初始显示基础几何体
  const [selectedScene, setSelectedScene] = useState<string>('basic-scene') // 初始选中基础几何体

  // 防抖hook
  const useDebounce = (func: Function, delay: number) => {
    const debounceRef = useRef<NodeJS.Timeout>()
    
    return useCallback((...args: any[]) => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
      debounceRef.current = setTimeout(() => func(...args), delay)
    }, [func, delay])
  }

  // 预设模型列表
  const presetModels = [
    {
      id: 'pink-pig-preset',
      name: '粉红猪',
      url: '/models/pink_pig.obj',
      type: 'obj' as const,
      size: 458321,
      thumbnail: '', // 可以后续添加缩略图
      metadata: {
        vertices: 12000, // 估算值
        faces: 8000,     // 估算值
        materials: 1,
        animations: [],
      },
    },
  ]

  // 场景选择处理函数
  const handleSceneSelect = useDebounce(async (sceneId: string) => {
    if (sceneLoading) return // 正在加载时不允许切换

    setSceneLoading(sceneId)

    try {
      if (sceneId === 'basic-scene') {
        // 切换到基础几何体场景
        await new Promise(resolve => setTimeout(resolve, 800)) // 模拟加载时间
        
        // 清除所有模型，显示基础几何体
        models.forEach(model => removeModel(model.id))
        selectModel(null)
        setShowBasicGeometry(true)
        setSelectedScene('basic-scene')
        
      } else if (sceneId === 'pink-pig') {
        // 切换到粉红猪模型场景
        await new Promise(resolve => setTimeout(resolve, 1200)) // 模拟加载时间
        
        // 隐藏基础几何体，加载粉红猪模型
        setShowBasicGeometry(false)
        handleLoadPresetModel(presetModels[0])
        setSelectedScene('pink-pig')
      }
    } catch (error) {
      console.error('场景加载失败:', error)
    } finally {
      setSceneLoading(null)
    }
  }, 300)

  // 加载预设模型
  const handleLoadPresetModel = (presetModel: any) => {
    // 检查是否已经加载
    const existingModel = models.find(m => m.id === presetModel.id)
    if (existingModel) {
      selectModel(presetModel.id)
      return
    }

    // 添加到模型列表
    addModel(presetModel)
    selectModel(presetModel.id)
  }

  const selectedModelData = models.find(m => m.id === selectedModel)

  // 删除模型
  const handleDeleteModel = (modelId: string) => {
    removeModel(modelId)
    if (selectedModel === modelId) {
      selectModel(null)
    }
  }

  // 重置场景
  const handleResetScene = () => {
    // 清除所有模型，回到基础几何体
    models.forEach(model => removeModel(model.id))
    setShowBasicGeometry(true)
    setSelectedScene('basic-scene')
    selectModel(null)
  }

  // 播放/暂停动画
  const handleAnimationToggle = () => {
    if (activeAnimation && selectedModelData?.metadata?.animations.length) {
      setActiveAnimation(null)
    } else if (selectedModelData?.metadata?.animations.length) {
      setActiveAnimation(selectedModelData.metadata.animations[0])
    }
  }

  return (
    <div className="w-full h-screen relative overflow-hidden">
      {/* 导航栏 */}
      <motion.nav
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="absolute top-0 left-0 right-0 z-20 p-4"
      >
        <div className="flex items-center justify-between">
          <Link to="/" className="btn-ghost">
            <Home className="w-4 h-4 mr-2" />
            返回首页
          </Link>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={toggleModelLibrary}
              className={`btn-ghost ${ui.showModelLibrary ? 'bg-accent' : ''}`}
            >
              <Upload className="w-4 h-4 mr-2" />
              模型库
            </button>
            <button
              onClick={toggleControlPanel}
              className={`btn-ghost ${ui.showControlPanel ? 'bg-accent' : ''}`}
            >
              <Settings className="w-4 h-4 mr-2" />
              控制面板
            </button>
            <button
              onClick={() => setControlsVisible(!controlsVisible)}
              className="btn-ghost"
            >
              {controlsVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* 3D场景 */}
      <Scene
        enableControls={true}
        enableEnvironment={true}
        enableGrid={true}
        enableGizmo={true}
        enablePostProcessing={true}
      >
        {/* 渲染所有模型 */}
        {models.map((model) => (
          <ModelLoader
            key={model.id}
            modelId={model.id}
            url={model.url}
            interactive={true}
            onLoad={(object) => {
              console.log(`模型 ${model.name} 加载完成`, object)
            }}
            onError={(error) => {
              console.error(`模型 ${model.name} 加载失败:`, error)
            }}
          />
        ))}

        {/* 基础几何体场景 */}
        {models.length === 0 && showBasicGeometry && (
          <group>
            <mesh position={[0, 1, 0]} castShadow>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color="#3b82f6" metalness={0.3} roughness={0.4} />
            </mesh>
            <mesh position={[-2, 1, 0]} castShadow>
              <sphereGeometry args={[0.5, 32, 32]} />
              <meshStandardMaterial color="#ef4444" metalness={0.2} roughness={0.6} />
            </mesh>
            <mesh position={[2, 1, 0]} castShadow>
              <cylinderGeometry args={[0.5, 0.5, 1, 32]} />
              <meshStandardMaterial color="#10b981" metalness={0.5} roughness={0.3} />
            </mesh>
            
            {/* 额外的几何体 */}
            <mesh position={[0, 1, -2]} castShadow>
              <torusGeometry args={[0.6, 0.2, 16, 100]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.7} roughness={0.2} />
            </mesh>
            <mesh position={[-2, 1, 2]} castShadow>
              <octahedronGeometry args={[0.7]} />
              <meshStandardMaterial color="#8b5cf6" metalness={0.4} roughness={0.5} />
            </mesh>
            
            {/* 地面 */}
            <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[10, 10]} />
              <meshStandardMaterial color="#f3f4f6" />
            </mesh>
          </group>
        )}
      </Scene>

      {/* 模型库面板 */}
      <AnimatePresence>
        {ui.showModelLibrary && (
          <motion.div
            initial={{ x: -400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -400, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="absolute top-0 left-0 bottom-0 w-96 z-30"
          >
            <div className="h-full ui-panel m-4 overflow-hidden flex flex-col">
              <div className="p-4 border-b border-border">
                <h3 className="text-lg font-semibold text-foreground">模型库</h3>
                <p className="text-sm text-muted-foreground">管理和上传3D模型</p>
              </div>

              {/* 文件上传 */}
              <div className="p-4 border-b border-border">
                <FileUploader
                  accept={['.gltf', '.glb', '.fbx', '.obj']}
                  maxSize={50 * 1024 * 1024}
                  multiple={true}
                />
              </div>

              {/* 预设模型 */}
              <div className="p-4 border-b border-border">
                <h4 className="text-sm font-semibold text-foreground mb-3">预设模型</h4>
                <div className="space-y-2">
                  {presetModels.map((presetModel) => (
                    <motion.div
                      key={presetModel.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedModel === presetModel.id
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:bg-muted'
                      }`}
                      onClick={() => handleLoadPresetModel(presetModel)}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-pink-500/10 rounded-lg flex items-center justify-center">
                          <span className="text-pink-500 text-lg">🐷</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h5 className="font-medium text-foreground">{presetModel.name}</h5>
                          <p className="text-xs text-muted-foreground">
                            {presetModel.type.toUpperCase()} • {(presetModel.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            <span className="text-xs bg-pink-500/10 text-pink-400 px-2 py-0.5 rounded-full">
                              预设
                            </span>
                            <span className="text-xs bg-green-500/10 text-green-400 px-2 py-0.5 rounded-full">
                              已优化
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* 用户模型列表 */}
              <div className="flex-1 overflow-y-auto p-4">
                <h4 className="text-sm font-semibold text-foreground mb-3">我的模型</h4>
                {models.filter(m => !m.id.includes('preset')).length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    <Upload className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>还没有上传模型</p>
                    <p className="text-xs mt-2">拖拽文件到上方区域开始上传</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {models.filter(m => !m.id.includes('preset')).map((model) => (
                      <motion.div
                        key={model.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedModel === model.id
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:bg-muted'
                        }`}
                        onClick={() => selectModel(model.id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-foreground truncate">
                              {model.name}
                            </h4>
                            <p className="text-xs text-muted-foreground">
                              {model.type.toUpperCase()} • {(model.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                            {model.metadata && (
                              <div className="flex flex-wrap gap-2 mt-2 text-xs text-muted-foreground">
                                <span>{model.metadata.vertices.toLocaleString()} 顶点</span>
                                <span>{model.metadata.faces.toLocaleString()} 面</span>
                                {model.metadata.animations.length > 0 && (
                                  <span>{model.metadata.animations.length} 动画</span>
                                )}
                              </div>
                            )}
                          </div>
                          
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDeleteModel(model.id)
                            }}
                            className="text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 控制面板 */}
      <AnimatePresence>
        {ui.showControlPanel && controlsVisible && (
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="absolute top-0 right-0 bottom-0 w-80 z-30"
          >
            <div className="h-full ui-panel m-4 overflow-hidden flex flex-col">
              <div className="p-4 border-b border-border">
                <h3 className="text-lg font-semibold text-foreground">控制面板</h3>
                <p className="text-sm text-muted-foreground">场景和模型控制</p>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {/* 相机控制 */}
                <div>
                  <h4 className="font-medium text-foreground mb-3">相机控制</h4>
                  <div className="space-y-2">
                    <button
                      onClick={resetCamera}
                      className="btn-secondary w-full"
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      重置相机
                    </button>
                    {(models.length > 0 || showBasicGeometry) && (
                      <button
                        onClick={handleResetScene}
                        className="btn-ghost w-full text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        重置场景
                      </button>
                    )}
                  </div>
                </div>

                {/* 选中场景/模型信息 */}
                {(selectedModelData || (selectedScene === 'basic-scene' && showBasicGeometry)) && (
                  <div>
                    <h4 className="font-medium text-foreground mb-3">选中模型</h4>
                    <div className="space-y-3">
                      <div className="ui-panel p-3">
                        <div className="text-sm font-medium text-foreground mb-2">
                          {selectedModelData ? selectedModelData.name : '基础几何体'}
                        </div>
                        <div className="text-xs text-muted-foreground space-y-1">
                          <div>类型: {selectedModelData ? selectedModelData.type.toUpperCase() : 'GEOMETRY'}</div>
                          <div>大小: {selectedModelData ? (selectedModelData.size / 1024 / 1024).toFixed(2) : '0.00'} MB</div>
                          {selectedModelData ? (
                            selectedModelData.metadata && (
                              <>
                                <div>顶点: {selectedModelData.metadata.vertices.toLocaleString()}</div>
                                <div>面: {selectedModelData.metadata.faces.toLocaleString()}</div>
                                <div>材质: {selectedModelData.metadata.materials}</div>
                              </>
                            )
                          ) : (
                            <>
                              <div>顶点: 2,400</div>
                              <div>面: 1,600</div>
                              <div>材质: 5</div>
                            </>
                          )}
                        </div>
                      </div>

                      {/* 动画控制 */}
                      {selectedModelData?.metadata?.animations && selectedModelData.metadata.animations.length > 0 && (
                        <div>
                          <div className="text-sm font-medium text-foreground mb-2">动画控制</div>
                          <div className="space-y-2">
                            <button
                              onClick={handleAnimationToggle}
                              className="btn-primary w-full"
                            >
                              {activeAnimation ? (
                                <>
                                  <Pause className="w-4 h-4 mr-2" />
                                  暂停动画
                                </>
                              ) : (
                                <>
                                  <Play className="w-4 h-4 mr-2" />
                                  播放动画
                                </>
                              )}
                            </button>
                            
                            {selectedModelData?.metadata?.animations.map((animation, index) => (
                              <button
                                key={index}
                                onClick={() => setActiveAnimation(animation)}
                                className={`btn-ghost w-full text-left ${
                                  activeAnimation === animation ? 'bg-accent' : ''
                                }`}
                              >
                                {animation}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 当没有选中模型时的提示 */}
                {!selectedModelData && models.length > 0 && (
                  <div className="text-center text-muted-foreground py-8">
                    <Eye className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>点击模型查看详情</p>
                    <p className="text-xs mt-2">选中的模型会显示蓝色边框</p>
                  </div>
                )}

                {/* 场景选择 - 显示在没有用户上传模型时或显示基础几何体时 */}
                {(models.length === 0 || showBasicGeometry) && (
                  <div className="space-y-4">
                    <div className="text-center mb-6">
                      <h4 className="font-medium text-foreground mb-2">场景选择</h4>
                      <p className="text-xs text-muted-foreground">选择一个场景进行3D体验</p>
                    </div>

                    {/* 场景选择选项 */}
                    <div className="space-y-3">
                      {/* 基础几何体场景 */}
                      <SceneOption
                        id="basic-scene"
                        title="基础几何体"
                        description="立方体、球体、圆柱体演示"
                        icon="🎲"
                        color="blue"
                        isLoading={sceneLoading === 'basic-scene'}
                        isSelected={selectedScene === 'basic-scene'}
                        onSelect={() => handleSceneSelect('basic-scene')}
                      />

                      {/* 粉红猪模型 */}
                      <SceneOption
                        id="pink-pig"
                        title="粉红猪模型"
                        description="预设的3D小猪模型"
                        icon="🐷"
                        color="pink"
                        isLoading={sceneLoading === 'pink-pig'}
                        isSelected={selectedScene === 'pink-pig'}
                        onSelect={() => handleSceneSelect('pink-pig')}
                      />
                    </div>

                    <div className="text-center mt-6 pt-4 border-t border-border/50">
                      <p className="text-xs text-muted-foreground">
                        💡 你也可以打开模型库上传自己的3D文件
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 底部工具栏 */}
      {controlsVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20"
        >
          <div className="ui-panel px-6 py-3">
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <span>鼠标左键: 旋转</span>
              <span>鼠标右键: 平移</span>
              <span>滚轮: 缩放</span>
              <span>点击模型: 选择</span>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default ModelViewerPage
