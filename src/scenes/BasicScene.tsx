import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float, Text3D, Center } from '@react-three/drei'
import * as THREE from 'three'

interface BasicSceneProps {
  showAnimation?: boolean
  showText?: boolean
  lightIntensity?: number
}

// 旋转立方体组件
const RotatingCube: React.FC<{ position: [number, number, number]; color: string }> = ({ 
  position, 
  color 
}) => {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.5
      meshRef.current.rotation.y += delta * 0.8
    }
  })

  return (
    <mesh ref={meshRef} position={position} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial 
        color={color} 
        metalness={0.6} 
        roughness={0.4}
      />
    </mesh>
  )
}

// 跳跃球体组件
const BouncingSphere: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.abs(Math.sin(state.clock.elapsedTime * 3)) * 2
    }
  })

  return (
    <mesh ref={meshRef} position={position} castShadow>
      <sphereGeometry args={[0.5, 32, 32]} />
      <meshStandardMaterial 
        color="#ef4444" 
        metalness={0.8} 
        roughness={0.2}
      />
    </mesh>
  )
}

// 脉动环形组件
const PulsatingTorus: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (meshRef.current) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.3
      meshRef.current.scale.set(scale, scale, scale)
      meshRef.current.rotation.x += 0.01
      meshRef.current.rotation.z += 0.02
    }
  })

  return (
    <mesh ref={meshRef} position={position} castShadow>
      <torusGeometry args={[1, 0.3, 16, 100]} />
      <meshStandardMaterial 
        color="#10b981" 
        metalness={0.7} 
        roughness={0.3}
      />
    </mesh>
  )
}

// 螺旋几何体组件
const SpiralGeometry: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.5
    }
  })

  // 创建螺旋排列的小立方体
  const cubes = React.useMemo(() => {
    const cubesArray = []
    const count = 20
    const radius = 3

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 4
      const y = (i / count) * 4 - 2
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius

      cubesArray.push(
        <mesh key={i} position={[x, y, z]} castShadow>
          <boxGeometry args={[0.2, 0.2, 0.2]} />
          <meshStandardMaterial 
            color={`hsl(${(i / count) * 360}, 70%, 60%)`}
            metalness={0.5}
            roughness={0.5}
          />
        </mesh>
      )
    }

    return cubesArray
  }, [])

  return <group ref={groupRef}>{cubes}</group>
}

// 动态地面组件
const DynamicGround: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (meshRef.current && meshRef.current.geometry) {
      const geometry = meshRef.current.geometry as THREE.PlaneGeometry
      const position = geometry.attributes.position

      // 创建波浪效果
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i)
        const z = position.getZ(i)
        const waveX = Math.sin(x * 0.5 + state.clock.elapsedTime) * 0.1
        const waveZ = Math.sin(z * 0.5 + state.clock.elapsedTime * 0.5) * 0.1
        position.setY(i, waveX + waveZ)
      }
      
      position.needsUpdate = true
      geometry.computeVertexNormals()
    }
  })

  return (
    <mesh 
      ref={meshRef} 
      position={[0, -0.5, 0]} 
      rotation={[-Math.PI / 2, 0, 0]} 
      receiveShadow
    >
      <planeGeometry args={[15, 15, 64, 64]} />
      <meshStandardMaterial 
        color="#6366f1" 
        metalness={0.3} 
        roughness={0.7}
        wireframe={false}
      />
    </mesh>
  )
}

// 浮动粒子组件
const FloatingParticles: React.FC = () => {
  const pointsRef = useRef<THREE.Points>(null)
  const particleCount = 200

  const [positions, colors] = React.useMemo(() => {
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)

    for (let i = 0; i < particleCount; i++) {
      // 随机位置
      positions[i * 3] = (Math.random() - 0.5) * 15
      positions[i * 3 + 1] = Math.random() * 8
      positions[i * 3 + 2] = (Math.random() - 0.5) * 15

      // 随机颜色
      const color = new THREE.Color()
      color.setHSL(Math.random(), 0.7, 0.6)
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    }

    return [positions, colors]
  }, [])

  useFrame((state) => {
    if (pointsRef.current) {
      const positions = pointsRef.current.geometry.attributes.position.array as Float32Array
      
      for (let i = 0; i < particleCount; i++) {
        // 创建浮动效果
        positions[i * 3 + 1] += Math.sin(state.clock.elapsedTime + i * 0.1) * 0.002
        
        // 边界检查
        if (positions[i * 3 + 1] > 8) {
          positions[i * 3 + 1] = 0
        }
      }
      
      pointsRef.current.geometry.attributes.position.needsUpdate = true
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
        <bufferAttribute
          attach="attributes-color"
          count={particleCount}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation
      />
    </points>
  )
}

// 主基础场景组件
const BasicScene: React.FC<BasicSceneProps> = ({
  showAnimation = true,
  showText = true,
  lightIntensity = 1,
}) => {
  return (
    <group>
      {/* 3D文本 */}
      {showText && (
        <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
          <Center position={[0, 3, 0]}>
            <Text3D
              font="/fonts/helvetiker_regular.typeface.json"
              size={0.8}
              height={0.1}
              curveSegments={12}
              castShadow
            >
              React Three.js
              <meshStandardMaterial 
                color="#3b82f6" 
                metalness={0.8} 
                roughness={0.2}
              />
            </Text3D>
          </Center>
        </Float>
      )}

      {/* 动画几何体 */}
      {showAnimation && (
        <>
          {/* 旋转立方体 */}
          <RotatingCube position={[-3, 1, 0]} color="#3b82f6" />
          <RotatingCube position={[3, 1, 0]} color="#f59e0b" />
          
          {/* 跳跃球体 */}
          <BouncingSphere position={[0, 1, 2]} />
          
          {/* 脉动环形 */}
          <PulsatingTorus position={[0, 2, -3]} />
          
          {/* 螺旋几何体 */}
          <SpiralGeometry />
          
          {/* 浮动粒子 */}
          <FloatingParticles />
        </>
      )}

      {/* 动态地面 */}
      <DynamicGround />

      {/* 静态地面边框 */}
      <mesh position={[0, -0.51, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial 
          color="#1f2937" 
          transparent 
          opacity={0.8}
        />
      </mesh>

      {/* 装饰性几何体 */}
      <Float speed={1} rotationIntensity={0.3} floatIntensity={0.5}>
        <mesh position={[-6, 1, -6]} castShadow>
          <dodecahedronGeometry args={[0.8]} />
          <meshStandardMaterial 
            color="#8b5cf6" 
            metalness={0.9} 
            roughness={0.1}
          />
        </mesh>
      </Float>

      <Float speed={1.5} rotationIntensity={0.4} floatIntensity={0.8}>
        <mesh position={[6, 1, -6]} castShadow>
          <icosahedronGeometry args={[0.8]} />
          <meshStandardMaterial 
            color="#ef4444" 
            metalness={0.7} 
            roughness={0.3}
          />
        </mesh>
      </Float>

      {/* 环境光增强 */}
      <ambientLight intensity={0.2 * lightIntensity} />
      
      {/* 额外的点光源 */}
      <pointLight 
        position={[5, 5, 5]} 
        intensity={0.5 * lightIntensity} 
        color="#3b82f6"
        castShadow
      />
      <pointLight 
        position={[-5, 3, -5]} 
        intensity={0.3 * lightIntensity} 
        color="#ef4444"
      />
    </group>
  )
}

export default BasicScene
