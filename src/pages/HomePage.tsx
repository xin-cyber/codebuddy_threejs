import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Box, Upload, Eye, Zap, Palette, Settings } from 'lucide-react'

const HomePage: React.FC = () => {
  const features = [
    {
      icon: <Box className="w-8 h-8" />,
      title: '3D模型展示',
      description: '支持GLTF、GLB、FBX等多种3D模型格式',
      color: 'text-blue-500',
    },
    {
      icon: <Upload className="w-8 h-8" />,
      title: '文件上传',
      description: '拖拽上传，支持批量处理和进度显示',
      color: 'text-green-500',
    },
    {
      icon: <Eye className="w-8 h-8" />,
      title: '实时预览',
      description: '高质量实时渲染，支持阴影和后处理效果',
      color: 'text-purple-500',
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: '性能优化',
      description: '内置性能监控，自动优化渲染性能',
      color: 'text-yellow-500',
    },
    {
      icon: <Palette className="w-8 h-8" />,
      title: '材质编辑',
      description: '可视化材质编辑器，支持PBR工作流',
      color: 'text-pink-500',
    },
    {
      icon: <Settings className="w-8 h-8" />,
      title: '场景控制',
      description: '完整的场景控制面板，自定义光照和环境',
      color: 'text-cyan-500',
    },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
      },
    },
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <div className="relative flex flex-col">
        {/* 导航栏 */}
        <motion.nav
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="relative z-10 p-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Box className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gradient">
                React Three.js Template
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <Link to="/viewer" className="btn-ghost">
                模型查看器
              </Link>
              <Link to="/demo" className="btn-primary">
                在线演示
              </Link>
            </div>
          </div>
        </motion.nav>

        {/* 主要内容 */}
        <div className="px-6 py-12 pb-20">
          <div className="max-w-6xl mx-auto text-center">
            {/* 标题区域 */}
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="mb-16"
            >
              <h2 className="text-5xl md:text-6xl font-bold text-gradient mb-6">
                下一代3D开发模板
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
                基于 React + Three.js 构建的现代化3D应用开发模板，
                集成了最佳实践和完整的开发工具链
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/demo" className="btn-primary text-lg px-8 py-3">
                  开始体验
                </Link>
                <Link to="/viewer" className="btn-secondary text-lg px-8 py-3">
                  模型查看器
                </Link>
              </div>
            </motion.div>

            {/* 功能特性 */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16"
            >
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  className="ui-panel hover:shadow-xl transition-shadow duration-300"
                >
                  <div className={`${feature.color} mb-4`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </motion.div>

            {/* 技术栈 */}
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="ui-panel relative overflow-hidden"
            >
              {/* 背景渐变 */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
              
              <div className="relative z-10">
                <div className="flex items-center justify-center mb-8">
                  <h3 className="text-2xl font-bold text-gradient">
                    🚀 技术栈
                  </h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* 前端框架 */}
                  <motion.div 
                    className="group"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="ui-panel h-full hover:shadow-lg transition-all duration-300 border-l-4 border-blue-500">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                          <span className="text-blue-500 text-lg">⚛️</span>
                        </div>
                        <h4 className="font-semibold text-blue-400 text-base">前端框架</h4>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                          <span className="text-foreground font-medium">React 18</span>
                          <span className="text-xs text-blue-400 bg-blue-500/10 px-2 py-1 rounded-full">核心</span>
                        </div>
                        <div className="flex items-center justify-between p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                          <span className="text-foreground font-medium">TypeScript</span>
                          <span className="text-xs text-blue-400 bg-blue-500/10 px-2 py-1 rounded-full">类型</span>
                        </div>
                        <div className="flex items-center justify-between p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                          <span className="text-foreground font-medium">Vite</span>
                          <span className="text-xs text-blue-400 bg-blue-500/10 px-2 py-1 rounded-full">构建</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* 3D渲染 */}
                  <motion.div 
                    className="group"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="ui-panel h-full hover:shadow-lg transition-all duration-300 border-l-4 border-green-500">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                          <span className="text-green-500 text-lg">🎮</span>
                        </div>
                        <h4 className="font-semibold text-green-400 text-base">3D渲染</h4>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                          <span className="text-foreground font-medium">Three.js</span>
                          <span className="text-xs text-green-400 bg-green-500/10 px-2 py-1 rounded-full">引擎</span>
                        </div>
                        <div className="flex items-center justify-between p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                          <span className="text-foreground font-medium">React Three Fiber</span>
                          <span className="text-xs text-green-400 bg-green-500/10 px-2 py-1 rounded-full">渲染</span>
                        </div>
                        <div className="flex items-center justify-between p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                          <span className="text-foreground font-medium">React Three Drei</span>
                          <span className="text-xs text-green-400 bg-green-500/10 px-2 py-1 rounded-full">组件</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* 状态管理 */}
                  <motion.div 
                    className="group"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="ui-panel h-full hover:shadow-lg transition-all duration-300 border-l-4 border-purple-500">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
                          <span className="text-purple-500 text-lg">🔄</span>
                        </div>
                        <h4 className="font-semibold text-purple-400 text-base">状态管理</h4>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                          <span className="text-foreground font-medium">Zustand</span>
                          <span className="text-xs text-purple-400 bg-purple-500/10 px-2 py-1 rounded-full">状态</span>
                        </div>
                        <div className="flex items-center justify-between p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                          <span className="text-foreground font-medium">React Query</span>
                          <span className="text-xs text-purple-400 bg-purple-500/10 px-2 py-1 rounded-full">数据</span>
                        </div>
                        <div className="flex items-center justify-between p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                          <span className="text-foreground font-medium">React Router</span>
                          <span className="text-xs text-purple-400 bg-purple-500/10 px-2 py-1 rounded-full">路由</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* 样式工具 */}
                  <motion.div 
                    className="group"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="ui-panel h-full hover:shadow-lg transition-all duration-300 border-l-4 border-yellow-500">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="w-10 h-10 bg-yellow-500/10 rounded-lg flex items-center justify-center">
                          <span className="text-yellow-500 text-lg">🎨</span>
                        </div>
                        <h4 className="font-semibold text-yellow-400 text-base">样式工具</h4>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                          <span className="text-foreground font-medium">Tailwind CSS</span>
                          <span className="text-xs text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded-full">样式</span>
                        </div>
                        <div className="flex items-center justify-between p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                          <span className="text-foreground font-medium">Framer Motion</span>
                          <span className="text-xs text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded-full">动画</span>
                        </div>
                        <div className="flex items-center justify-between p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                          <span className="text-foreground font-medium">Styled Components</span>
                          <span className="text-xs text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded-full">CSS-in-JS</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* 底部统计信息 */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 1 }}
                  className="mt-8 pt-6 border-t border-border/50"
                >
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div className="space-y-1">
                      <div className="text-2xl font-bold text-blue-400">18+</div>
                      <div className="text-xs text-muted-foreground">核心依赖</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-2xl font-bold text-green-400">100%</div>
                      <div className="text-xs text-muted-foreground">TypeScript</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-2xl font-bold text-purple-400">WebGL</div>
                      <div className="text-xs text-muted-foreground">硬件加速</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-2xl font-bold text-yellow-400">ESM</div>
                      <div className="text-xs text-muted-foreground">现代化</div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* 背景装饰 */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute top-20 right-20 w-32 h-32 border border-primary/20 rounded-full"
          />
          <motion.div
            animate={{
              rotate: -360,
            }}
            transition={{
              duration: 25,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute bottom-20 left-20 w-24 h-24 border border-secondary/20 rounded-full"
          />
          <motion.div
            animate={{
              y: [-10, 10, -10],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute top-1/2 left-10 w-16 h-16 bg-accent/10 rounded-lg"
          />
        </div>
      </div>
    </div>
  )
}

export default HomePage
