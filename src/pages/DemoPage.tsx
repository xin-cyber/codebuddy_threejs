import React, { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, Play, Pause, RotateCcw, Palette, Zap } from 'lucide-react'
import { useFrame } from '@react-three/fiber'
import { Text, Float, MeshDistortMaterial, Sphere } from '@react-three/drei'
import { Leva, useControls } from 'leva'
import * as THREE from 'three'
import Scene from '@components/Scene'
import { useSceneStore } from '@stores/sceneStore'

// 动画立方体组件
const AnimatedCube: React.FC<{ position: [number, number, number]; color: string }> = ({ 
  position, 
  color 
}) => {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.5
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.8
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.2
    }
  })

  return (
    <mesh ref={meshRef} position={position} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={color} metalness={0.8} roughness={0.2} />
    </mesh>
  )
}

// 粒子系统组件
const ParticleSystem: React.FC = () => {
  const pointsRef = useRef<THREE.Points>(null)
  const particleCount = 500

  const positions = React.useMemo(() => {
    const arr = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 20
      arr[i * 3 + 1] = (Math.random() - 0.5) * 20
      arr[i * 3 + 2] = (Math.random() - 0.5) * 20
    }
    return arr
  }, [])

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.x = state.clock.elapsedTime * 0.1
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.15
    }
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.1}
        color="#3b82f6"
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  )
}

// 交互式球体组件
const InteractiveSphere: React.FC = () => {
  const [hovered, setHovered] = React.useState(false)
  const [clicked, setClicked] = React.useState(false)

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={2}>
      <Sphere
        args={[1, 64, 64]}
        position={[3, 2, 0]}
        onClick={() => setClicked(!clicked)}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        castShadow
      >
        <MeshDistortMaterial
          color={clicked ? "#ef4444" : hovered ? "#f59e0b" : "#8b5cf6"}
          distort={hovered ? 0.6 : 0.1}
          speed={hovered ? 5 : 2}
          roughness={0.1}
          metalness={0.8}
        />
      </Sphere>
    </Float>
  )
}

// 3D文本组件
const Scene3DText: React.FC = () => {
  return (
    <Text
      position={[0, 4, 0]}
      fontSize={1}
      color="#3b82f6"
      anchorX="center"
      anchorY="middle"
      castShadow
    >
      React Three.js
    </Text>
  )
}

// 演示场景组件
const DemoScene: React.FC = () => {
  const { 
    postProcessing,
    toggleBloom,
    toggleSSAO,
    resetCamera,
  } = useSceneStore()

  // Leva控制面板
  const { 
    autoRotate,
    particlesVisible,
    textVisible,
  } = useControls({
    autoRotate: { value: true, label: '自动旋转' },
    particlesVisible: { value: true, label: '显示粒子' },
    textVisible: { value: true, label: '显示文字' },
  })

  // 更新自动旋转设置
  React.useEffect(() => {
    const { updateControls } = useSceneStore.getState()
    updateControls({ autoRotate })
  }, [autoRotate])

  return (
    <>
      {/* 3D文本 */}
      {textVisible && <Scene3DText />}

      {/* 动画立方体 */}
      <AnimatedCube position={[-3, 1, 0]} color="#3b82f6" />
      <AnimatedCube position={[0, 1, 0]} color="#ef4444" />
      <AnimatedCube position={[3, 1, -2]} color="#10b981" />

      {/* 交互式球体 */}
      <InteractiveSphere />

      {/* 粒子系统 */}
      {particlesVisible && <ParticleSystem />}

      {/* 地面 */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial 
          color="#f3f4f6" 
          metalness={0.1} 
          roughness={0.9}
        />
      </mesh>

      {/* 额外的装饰性几何体 */}
      <Float speed={3} rotationIntensity={0.5} floatIntensity={1}>
        <mesh position={[-5, 2, -3]} castShadow>
          <torusGeometry args={[0.8, 0.3, 16, 100]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.7} roughness={0.3} />
        </mesh>
      </Float>

      <Float speed={1.5} rotationIntensity={0.8} floatIntensity={1.5}>
        <mesh position={[5, 1.5, -2]} castShadow>
          <octahedronGeometry args={[0.8]} />
          <meshStandardMaterial color="#8b5cf6" metalness={0.9} roughness={0.1} />
        </mesh>
      </Float>
    </>
  )
}

const DemoPage: React.FC = () => {
  const {
    postProcessing,
    toggleBloom,
    toggleSSAO,
    toggleOutline,
    resetCamera,
    resetScene,
  } = useSceneStore()

  return (
    <div className="w-full h-screen relative overflow-hidden">
      {/* Leva调试面板 */}
      <Leva 
        collapsed={false}
        oneLineLabels={true}
        titleBar={{ position: { x: 10, y: 50 } }}
      />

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
            <Link to="/viewer" className="btn-secondary">
              模型查看器
            </Link>
            <button
              onClick={resetCamera}
              className="btn-ghost"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              重置相机
            </button>
            <button
              onClick={resetScene}
              className="btn-ghost"
            >
              重置场景
            </button>
          </div>
        </div>
      </motion.nav>

      {/* 3D场景 */}
      <Scene
        enableControls={true}
        enableEnvironment={true}
        enableGrid={false}
        enableGizmo={true}
        enablePostProcessing={true}
      >
        <DemoScene />
      </Scene>

      {/* 控制面板 */}
      <motion.div
        initial={{ x: -300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="absolute bottom-4 left-4 z-20"
      >
        <div className="ui-panel space-y-4">
          <h3 className="text-lg font-semibold text-foreground">后处理效果</h3>
          
          <div className="space-y-3">
            <button
              onClick={toggleBloom}
              className={`btn-ghost w-full justify-start ${
                postProcessing.bloom.enabled ? 'bg-accent' : ''
              }`}
            >
              <Zap className="w-4 h-4 mr-2" />
              泛光效果 {postProcessing.bloom.enabled ? '开启' : '关闭'}
            </button>
            
            <button
              onClick={toggleSSAO}
              className={`btn-ghost w-full justify-start ${
                postProcessing.ssao.enabled ? 'bg-accent' : ''
              }`}
            >
              <Palette className="w-4 h-4 mr-2" />
              环境光遮蔽 {postProcessing.ssao.enabled ? '开启' : '关闭'}
            </button>
            
            <button
              onClick={toggleOutline}
              className={`btn-ghost w-full justify-start ${
                postProcessing.outline.enabled ? 'bg-accent' : ''
              }`}
            >
              描边效果 {postProcessing.outline.enabled ? '开启' : '关闭'}
            </button>
          </div>
        </div>
      </motion.div>

      {/* 功能说明 */}
      <motion.div
        initial={{ x: 300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="absolute bottom-4 right-4 z-20"
      >
        <div className="ui-panel">
          <h3 className="text-sm font-semibold text-foreground mb-3">演示功能</h3>
          <div className="space-y-2 text-xs text-muted-foreground">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full" />
              <span>动画立方体</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full" />
              <span>交互式球体</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <span>粒子系统</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-yellow-500 rounded-full" />
              <span>实时阴影</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-red-500 rounded-full" />
              <span>后处理效果</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 操作提示 */}
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1 }}
        className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20"
      >
        <div className="ui-panel px-6 py-3">
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <span>点击球体改变颜色</span>
            <span>使用左侧Leva面板调试</span>
            <span>鼠标控制相机视角</span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default DemoPage
