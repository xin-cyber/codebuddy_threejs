import React, { useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useDrag } from '@use-gesture/react'
import * as THREE from 'three'
import { useSceneStore } from '@stores/sceneStore'

interface InteractiveObjectProps {
  children: React.ReactNode
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: number | [number, number, number]
  enableDrag?: boolean
  enableHover?: boolean
  enableClick?: boolean
  onDrag?: (position: [number, number, number]) => void
  onHover?: (hovered: boolean) => void
  onClick?: () => void
  hoverColor?: string
  clickColor?: string
  dragPlane?: 'xy' | 'xz' | 'yz'
}

const InteractiveObject: React.FC<InteractiveObjectProps> = ({
  children,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  enableDrag = true,
  enableHover = true,
  enableClick = true,
  onDrag,
  onHover,
  onClick,
  hoverColor = '#f59e0b',
  clickColor = '#ef4444',
  dragPlane = 'xz',
}) => {
  const groupRef = useRef<THREE.Group>(null)
  const { camera, gl, raycaster, pointer } = useThree()
  
  const [hovered, setHovered] = useState(false)
  const [clicked, setClicked] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [originalPosition] = useState<[number, number, number]>(position)

  // 创建拖拽平面
  const dragPlaneRef = useRef<THREE.Plane>(new THREE.Plane())
  const intersectionPoint = useRef<THREE.Vector3>(new THREE.Vector3())

  // 设置拖拽平面
  React.useEffect(() => {
    const plane = dragPlaneRef.current
    switch (dragPlane) {
      case 'xy':
        plane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, position[2]))
        break
      case 'xz':
        plane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, position[1], 0))
        break
      case 'yz':
        plane.setFromNormalAndCoplanarPoint(new THREE.Vector3(1, 0, 0), new THREE.Vector3(position[0], 0, 0))
        break
    }
  }, [dragPlane, position])

  // 拖拽手势处理
  const bind = useDrag(
    ({ active, movement: [mx, my], timeStamp, first, last }) => {
      if (!enableDrag || !groupRef.current) return

      if (first) {
        setDragging(true)
        gl.domElement.style.cursor = 'grabbing'
      }

      if (active) {
        // 计算鼠标射线与拖拽平面的交点
        const rect = gl.domElement.getBoundingClientRect()
        const x = ((pointer.x * rect.width) / rect.width) * 2 - 1
        const y = -((pointer.y * rect.height) / rect.height) * 2 + 1

        raycaster.setFromCamera(new THREE.Vector2(x, y), camera)
        raycaster.ray.intersectPlane(dragPlaneRef.current, intersectionPoint.current)

        if (intersectionPoint.current) {
          const newPosition: [number, number, number] = [
            intersectionPoint.current.x,
            dragPlane === 'xz' ? originalPosition[1] : intersectionPoint.current.y,
            intersectionPoint.current.z,
          ]

          groupRef.current.position.set(...newPosition)
          onDrag?.(newPosition)
        }
      }

      if (last) {
        setDragging(false)
        gl.domElement.style.cursor = hovered ? 'pointer' : 'default'
      }
    }
  )

  // 鼠标悬停处理
  const handlePointerOver = (event: THREE.Event) => {
    if (!enableHover) return
    
    event.stopPropagation()
    setHovered(true)
    gl.domElement.style.cursor = dragging ? 'grabbing' : 'pointer'
    onHover?.(true)
  }

  const handlePointerOut = (event: THREE.Event) => {
    if (!enableHover) return
    
    setHovered(false)
    gl.domElement.style.cursor = 'default'
    onHover?.(false)
  }

  // 点击处理
  const handleClick = (event: THREE.Event) => {
    if (!enableClick) return
    
    event.stopPropagation()
    setClicked(!clicked)
    onClick?.()
  }

  // 动画更新
  useFrame((state, delta) => {
    if (groupRef.current) {
      // 悬停时的缩放动画
      if (hovered && !dragging) {
        groupRef.current.scale.lerp(
          new THREE.Vector3(1.1, 1.1, 1.1),
          delta * 5
        )
      } else {
        const targetScale = typeof scale === 'number' 
          ? new THREE.Vector3(scale, scale, scale)
          : new THREE.Vector3(...scale)
        groupRef.current.scale.lerp(targetScale, delta * 5)
      }

      // 点击时的旋转动画
      if (clicked) {
        groupRef.current.rotation.y += delta * 2
      }

      // 拖拽时的倾斜效果
      if (dragging) {
        groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 8) * 0.1
      } else {
        groupRef.current.rotation.z = THREE.MathUtils.lerp(
          groupRef.current.rotation.z,
          0,
          delta * 5
        )
      }
    }
  })

  // 获取当前颜色
  const getCurrentColor = () => {
    if (clicked) return clickColor
    if (hovered) return hoverColor
    return undefined
  }

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
      {...(enableDrag ? bind() : {})}
    >
      {/* 交互状态指示器 */}
      {(hovered || clicked || dragging) && (
        <mesh>
          <sphereGeometry args={[2, 16, 16]} />
          <meshBasicMaterial
            color={getCurrentColor()}
            transparent
            opacity={0.1}
            wireframe
          />
        </mesh>
      )}

      {/* 拖拽指示器 */}
      {dragging && (
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[1.5, 1.5, 0.02, 32]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.3}
          />
        </mesh>
      )}

      {/* 子组件 */}
      {React.cloneElement(children as React.ReactElement, {
        material: React.cloneElement(
          (children as React.ReactElement).props.material || <meshStandardMaterial />,
          {
            color: getCurrentColor() || (children as React.ReactElement).props.material?.props.color,
          }
        ),
      })}
    </group>
  )
}

// 预定义的交互式几何体组件
export const InteractiveCube: React.FC<Omit<InteractiveObjectProps, 'children'> & {
  size?: number
  color?: string
}> = ({ size = 1, color = '#3b82f6', ...props }) => (
  <InteractiveObject {...props}>
    <mesh castShadow>
      <boxGeometry args={[size, size, size]} />
      <meshStandardMaterial color={color} metalness={0.6} roughness={0.4} />
    </mesh>
  </InteractiveObject>
)

export const InteractiveSphere: React.FC<Omit<InteractiveObjectProps, 'children'> & {
  radius?: number
  color?: string
}> = ({ radius = 0.5, color = '#ef4444', ...props }) => (
  <InteractiveObject {...props}>
    <mesh castShadow>
      <sphereGeometry args={[radius, 32, 32]} />
      <meshStandardMaterial color={color} metalness={0.8} roughness={0.2} />
    </mesh>
  </InteractiveObject>
)

export const InteractiveCylinder: React.FC<Omit<InteractiveObjectProps, 'children'> & {
  radius?: number
  height?: number
  color?: string
}> = ({ radius = 0.5, height = 1, color = '#10b981', ...props }) => (
  <InteractiveObject {...props}>
    <mesh castShadow>
      <cylinderGeometry args={[radius, radius, height, 32]} />
      <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
    </mesh>
  </InteractiveObject>
)

export const InteractiveTorus: React.FC<Omit<InteractiveObjectProps, 'children'> & {
  radius?: number
  tube?: number
  color?: string
}> = ({ radius = 1, tube = 0.3, color = '#f59e0b', ...props }) => (
  <InteractiveObject {...props}>
    <mesh castShadow>
      <torusGeometry args={[radius, tube, 16, 100]} />
      <meshStandardMaterial color={color} metalness={0.5} roughness={0.5} />
    </mesh>
  </InteractiveObject>
)

export default InteractiveObject
