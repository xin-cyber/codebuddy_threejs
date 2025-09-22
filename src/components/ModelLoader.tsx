import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF, useFBX, useAnimations, Clone } from '@react-three/drei'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader'
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader'
import * as THREE from 'three'
import { useSceneStore } from '@stores/sceneStore'
import type { ModelProps } from '@types/index'

interface ModelLoaderProps extends ModelProps {
  modelId?: string
  interactive?: boolean
  onLoad?: (object: THREE.Object3D) => void
  onError?: (error: Error) => void
}

// GLTF模型组件
const GLTFModel: React.FC<ModelLoaderProps> = ({
  url,
  position = { x: 0, y: 0, z: 0 },
  rotation = { x: 0, y: 0, z: 0 },
  scale = 1,
  animations,
  autoPlay = false,
  loop = true,
  interactive = false,
  onLoad,
  onError,
}) => {
  const groupRef = useRef<THREE.Group>(null)
  const { selectedModel, activeAnimation } = useSceneStore()
  
  try {
    const { scene, animations: gltfAnimations } = useGLTF(url)
    const { actions, mixer } = useAnimations(gltfAnimations, groupRef)

    // 处理动画
    React.useEffect(() => {
      if (activeAnimation && actions[activeAnimation]) {
        // 停止所有动画
        Object.values(actions).forEach(action => action?.stop())
        
        // 播放指定动画
        actions[activeAnimation]?.play()
      } else if (autoPlay && gltfAnimations.length > 0) {
        // 自动播放第一个动画
        const firstAnimation = gltfAnimations[0]
        actions[firstAnimation.name]?.play()
      }
    }, [activeAnimation, actions, autoPlay, gltfAnimations])

    // 模型加载完成回调
    React.useEffect(() => {
      if (scene && onLoad) {
        onLoad(scene)
      }
    }, [scene, onLoad])

    const scaleValue = typeof scale === 'number' ? [scale, scale, scale] : [scale.x, scale.y, scale.z]

    return (
      <group
        ref={groupRef}
        position={[position.x, position.y, position.z]}
        rotation={[rotation.x, rotation.y, rotation.z]}
        scale={scaleValue}
      >
        <Clone object={scene} />
      </group>
    )
  } catch (error) {
    console.error('GLTF模型加载失败:', error)
    onError?.(error as Error)
    return null
  }
}

// OBJ模型组件
const OBJModel: React.FC<ModelLoaderProps> = ({
  url,
  position = { x: 0, y: 0, z: 0 },
  rotation = { x: 0, y: 0, z: 0 },
  scale = 1,
  onLoad,
  onError,
}) => {
  const groupRef = useRef<THREE.Group>(null)
  const [model, setModel] = React.useState<THREE.Group | null>(null)

  React.useEffect(() => {
    const loadOBJ = async () => {
      try {
        const mtlLoader = new MTLLoader()
        const objLoader = new OBJLoader()

        // 获取OBJ文件路径和对应的MTL文件路径
        const objPath = url
        const mtlPath = url.replace('.obj', '.mtl')

        // 加载材质文件
        try {
          const materials = await mtlLoader.loadAsync(mtlPath)
          materials.preload()
          objLoader.setMaterials(materials)
        } catch (mtlError) {
          console.warn('MTL文件加载失败，使用默认材质:', mtlError)
        }

        // 加载OBJ文件
        const object = await objLoader.loadAsync(objPath)
        
        // 确保所有mesh都有材质
        object.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            if (!child.material) {
              child.material = new THREE.MeshStandardMaterial({ color: 0xcccccc })
            }
            child.castShadow = true
            child.receiveShadow = true
          }
        })

        setModel(object)
        onLoad?.(object)
      } catch (error) {
        console.error('OBJ模型加载失败:', error)
        onError?.(error as Error)
      }
    }

    loadOBJ()
  }, [url, onLoad, onError])

  const scaleValue = typeof scale === 'number' ? [scale, scale, scale] : [scale.x, scale.y, scale.z]

  return (
    <group
      ref={groupRef}
      position={[position.x, position.y, position.z]}
      rotation={[rotation.x, rotation.y, rotation.z]}
      scale={scaleValue}
    >
      {model && <primitive object={model} />}
    </group>
  )
}

// FBX模型组件
const FBXModel: React.FC<ModelLoaderProps> = ({
  url,
  position = { x: 0, y: 0, z: 0 },
  rotation = { x: 0, y: 0, z: 0 },
  scale = 1,
  autoPlay = false,
  onLoad,
  onError,
}) => {
  const groupRef = useRef<THREE.Group>(null)
  const { activeAnimation } = useSceneStore()
  
  try {
    const fbx = useFBX(url)
    const { actions } = useAnimations(fbx.animations, groupRef)

    // 处理动画
    React.useEffect(() => {
      if (activeAnimation && actions[activeAnimation]) {
        Object.values(actions).forEach(action => action?.stop())
        actions[activeAnimation]?.play()
      } else if (autoPlay && fbx.animations.length > 0) {
        const firstAnimation = fbx.animations[0]
        actions[firstAnimation.name]?.play()
      }
    }, [activeAnimation, actions, autoPlay, fbx.animations])

    // 模型加载完成回调
    React.useEffect(() => {
      if (fbx && onLoad) {
        onLoad(fbx)
      }
    }, [fbx, onLoad])

    const scaleValue = typeof scale === 'number' ? [scale, scale, scale] : [scale.x, scale.y, scale.z]

    return (
      <group
        ref={groupRef}
        position={[position.x, position.y, position.z]}
        rotation={[rotation.x, rotation.y, rotation.z]}
        scale={scaleValue}
      >
        <primitive object={fbx} />
      </group>
    )
  } catch (error) {
    console.error('FBX模型加载失败:', error)
    onError?.(error as Error)
    return null
  }
}

// 交互式模型包装器
const InteractiveModel: React.FC<{ 
  children: React.ReactNode
  modelId?: string
  interactive?: boolean
}> = ({ children, modelId, interactive = false }) => {
  const groupRef = useRef<THREE.Group>(null)
  const { selectedModel, selectModel } = useSceneStore()
  const [hovered, setHovered] = React.useState(false)

  const isSelected = selectedModel === modelId

  // 鼠标悬停动画
  useFrame(() => {
    if (groupRef.current && interactive) {
      if (hovered && !isSelected) {
        groupRef.current.rotation.y += 0.01
      }
    }
  })

  const handleClick = (event: THREE.Event) => {
    if (interactive && modelId) {
      event.stopPropagation()
      selectModel(isSelected ? null : modelId)
    }
  }

  const handlePointerOver = (event: THREE.Event) => {
    if (interactive) {
      event.stopPropagation()
      setHovered(true)
      document.body.style.cursor = 'pointer'
    }
  }

  const handlePointerOut = () => {
    if (interactive) {
      setHovered(false)
      document.body.style.cursor = 'default'
    }
  }

  return (
    <group
      ref={groupRef}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {/* 选中指示器 */}
      {isSelected && interactive && (
        <mesh>
          <boxGeometry args={[2, 2, 2]} />
          <meshBasicMaterial
            color="#3b82f6"
            transparent
            opacity={0.1}
            wireframe
          />
        </mesh>
      )}
      
      {children}
    </group>
  )
}

// 主模型加载器组件
const ModelLoader: React.FC<ModelLoaderProps> = (props) => {
  const { url, modelId, interactive = false } = props

  // 根据文件扩展名决定使用哪个加载器
  const modelComponent = useMemo(() => {
    const extension = url.split('.').pop()?.toLowerCase()
    
    switch (extension) {
      case 'gltf':
      case 'glb':
        return <GLTFModel {...props} />
      
      case 'fbx':
        return <FBXModel {...props} />
      
      case 'obj':
        return <OBJModel {...props} />
      
      default:
        console.warn(`不支持的模型格式: ${extension}`)
        return null
    }
  }, [url, props])

  return (
    <InteractiveModel modelId={modelId} interactive={interactive}>
      {modelComponent}
    </InteractiveModel>
  )
}

// 预加载钩子
export const usePreloadModel = (url: string) => {
  const extension = url.split('.').pop()?.toLowerCase()
  
  React.useEffect(() => {
    if (extension === 'gltf' || extension === 'glb') {
      useGLTF.preload(url)
    } else if (extension === 'fbx') {
      useFBX.preload(url)
    }
  }, [url, extension])
}

export default ModelLoader
