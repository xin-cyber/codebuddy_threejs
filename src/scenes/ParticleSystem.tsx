import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Points, Point } from '@react-three/drei'
import * as THREE from 'three'

interface ParticleSystemProps {
  count?: number
  radius?: number
  speed?: number
  size?: number
  color?: string
  opacity?: number
}

// 基础粒子系统组件
const BasicParticleSystem: React.FC<ParticleSystemProps> = ({
  count = 1000,
  radius = 5,
  speed = 0.5,
  size = 0.02,
  color = '#3b82f6',
  opacity = 0.6,
}) => {
  const pointsRef = useRef<THREE.Points>(null)

  const [positions, velocities] = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      // 球形分布
      const spherical = new THREE.Spherical(
        Math.random() * radius,
        Math.random() * Math.PI,
        Math.random() * Math.PI * 2
      )
      const position = new THREE.Vector3().setFromSpherical(spherical)

      positions[i * 3] = position.x
      positions[i * 3 + 1] = position.y
      positions[i * 3 + 2] = position.z

      // 随机速度
      velocities[i * 3] = (Math.random() - 0.5) * speed
      velocities[i * 3 + 1] = (Math.random() - 0.5) * speed
      velocities[i * 3 + 2] = (Math.random() - 0.5) * speed
    }

    return [positions, velocities]
  }, [count, radius, speed])

  useFrame((state, delta) => {
    if (pointsRef.current) {
      const positions = pointsRef.current.geometry.attributes.position.array as Float32Array

      for (let i = 0; i < count; i++) {
        // 更新位置
        positions[i * 3] += velocities[i * 3] * delta
        positions[i * 3 + 1] += velocities[i * 3 + 1] * delta
        positions[i * 3 + 2] += velocities[i * 3 + 2] * delta

        // 边界反弹
        if (Math.abs(positions[i * 3]) > radius) {
          velocities[i * 3] *= -1
        }
        if (Math.abs(positions[i * 3 + 1]) > radius) {
          velocities[i * 3 + 1] *= -1
        }
        if (Math.abs(positions[i * 3 + 2]) > radius) {
          velocities[i * 3 + 2] *= -1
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
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={size}
        color={color}
        transparent
        opacity={opacity}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

// 螺旋粒子系统
const SpiralParticleSystem: React.FC<{
  count?: number
  radius?: number
  height?: number
  speed?: number
}> = ({
  count = 500,
  radius = 3,
  height = 8,
  speed = 1,
}) => {
  const pointsRef = useRef<THREE.Points>(null)

  const positions = useMemo(() => {
    const positions = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      const t = i / count
      const angle = t * Math.PI * 8
      const y = (t - 0.5) * height
      const r = radius * (1 - t * 0.8)

      positions[i * 3] = Math.cos(angle) * r
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = Math.sin(angle) * r
    }

    return positions
  }, [count, radius, height])

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.elapsedTime * speed * 0.5
    }
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.03}
        color="#f59e0b"
        transparent
        opacity={0.8}
        sizeAttenuation
      />
    </points>
  )
}

// 火焰效果粒子系统
const FireParticleSystem: React.FC<{
  position?: [number, number, number]
  count?: number
  intensity?: number
}> = ({
  position = [0, 0, 0],
  count = 200,
  intensity = 1,
}) => {
  const pointsRef = useRef<THREE.Points>(null)

  const [positions, colors, sizes, lifetimes] = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const lifetimes = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      // 起始位置
      positions[i * 3] = position[0] + (Math.random() - 0.5) * 0.5
      positions[i * 3 + 1] = position[1]
      positions[i * 3 + 2] = position[2] + (Math.random() - 0.5) * 0.5

      // 火焰颜色渐变
      const life = Math.random()
      lifetimes[i] = life

      if (life > 0.7) {
        // 红色
        colors[i * 3] = 1
        colors[i * 3 + 1] = 0.2
        colors[i * 3 + 2] = 0
      } else if (life > 0.3) {
        // 橙色
        colors[i * 3] = 1
        colors[i * 3 + 1] = 0.5
        colors[i * 3 + 2] = 0
      } else {
        // 黄色
        colors[i * 3] = 1
        colors[i * 3 + 1] = 1
        colors[i * 3 + 2] = 0.2
      }

      sizes[i] = Math.random() * 0.1 + 0.02
    }

    return [positions, colors, sizes, lifetimes]
  }, [count, position])

  useFrame((state, delta) => {
    if (pointsRef.current) {
      const positions = pointsRef.current.geometry.attributes.position.array as Float32Array
      const colors = pointsRef.current.geometry.attributes.color.array as Float32Array

      for (let i = 0; i < count; i++) {
        // 上升运动
        positions[i * 3 + 1] += delta * 2 * intensity
        
        // 随机扰动
        positions[i * 3] += (Math.random() - 0.5) * delta * 0.5
        positions[i * 3 + 2] += (Math.random() - 0.5) * delta * 0.5

        // 生命周期
        lifetimes[i] -= delta * 0.5

        // 重置粒子
        if (lifetimes[i] <= 0 || positions[i * 3 + 1] > position[1] + 3) {
          positions[i * 3] = position[0] + (Math.random() - 0.5) * 0.5
          positions[i * 3 + 1] = position[1]
          positions[i * 3 + 2] = position[2] + (Math.random() - 0.5) * 0.5
          lifetimes[i] = 1

          // 重新设置颜色
          const life = Math.random()
          if (life > 0.7) {
            colors[i * 3] = 1
            colors[i * 3 + 1] = 0.2
            colors[i * 3 + 2] = 0
          } else if (life > 0.3) {
            colors[i * 3] = 1
            colors[i * 3 + 1] = 0.5
            colors[i * 3 + 2] = 0
          } else {
            colors[i * 3] = 1
            colors[i * 3 + 1] = 1
            colors[i * 3 + 2] = 0.2
          }
        }

        // 颜色衰减
        const alpha = lifetimes[i]
        colors[i * 3 + 1] *= alpha
        colors[i * 3 + 2] *= alpha
      }

      pointsRef.current.geometry.attributes.position.needsUpdate = true
      pointsRef.current.geometry.attributes.color.needsUpdate = true
    }
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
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
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

// 雪花粒子系统
const SnowParticleSystem: React.FC<{
  count?: number
  area?: number
  speed?: number
}> = ({
  count = 300,
  area = 10,
  speed = 1,
}) => {
  const pointsRef = useRef<THREE.Points>(null)

  const [positions, velocities] = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * area
      positions[i * 3 + 1] = Math.random() * area
      positions[i * 3 + 2] = (Math.random() - 0.5) * area

      velocities[i * 3] = (Math.random() - 0.5) * 0.1
      velocities[i * 3 + 1] = -Math.random() * speed
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.1
    }

    return [positions, velocities]
  }, [count, area, speed])

  useFrame((state, delta) => {
    if (pointsRef.current) {
      const positions = pointsRef.current.geometry.attributes.position.array as Float32Array

      for (let i = 0; i < count; i++) {
        positions[i * 3] += velocities[i * 3] * delta
        positions[i * 3 + 1] += velocities[i * 3 + 1] * delta
        positions[i * 3 + 2] += velocities[i * 3 + 2] * delta

        // 重置落下的雪花
        if (positions[i * 3 + 1] < -area / 2) {
          positions[i * 3] = (Math.random() - 0.5) * area
          positions[i * 3 + 1] = area / 2
          positions[i * 3 + 2] = (Math.random() - 0.5) * area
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
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.03}
        color="#ffffff"
        transparent
        opacity={0.8}
        sizeAttenuation
      />
    </points>
  )
}

// 主粒子系统组合组件
const ParticleSystem: React.FC<{
  type?: 'basic' | 'spiral' | 'fire' | 'snow' | 'all'
}> = ({ type = 'all' }) => {
  return (
    <group>
      {(type === 'basic' || type === 'all') && (
        <BasicParticleSystem 
          count={800}
          radius={4}
          speed={0.3}
          color="#3b82f6"
        />
      )}
      
      {(type === 'spiral' || type === 'all') && (
        <SpiralParticleSystem 
          count={300}
          radius={2}
          height={6}
          speed={0.5}
        />
      )}
      
      {(type === 'fire' || type === 'all') && (
        <FireParticleSystem 
          position={[-3, 0, 0]}
          count={150}
          intensity={1.2}
        />
      )}
      
      {(type === 'snow' || type === 'all') && (
        <SnowParticleSystem 
          count={200}
          area={8}
          speed={0.8}
        />
      )}
    </group>
  )
}

export default ParticleSystem
