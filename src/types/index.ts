import * as THREE from 'three'

// 基础类型定义
export interface Vector3 {
  x: number
  y: number
  z: number
}

export interface Euler {
  x: number
  y: number
  z: number
}

// 场景相关类型
export interface SceneConfig {
  background?: THREE.Color | THREE.Texture | null
  fog?: THREE.Fog | THREE.FogExp2 | null
  environment?: string | THREE.Texture
  shadows?: boolean
  toneMapped?: boolean
}

export interface CameraConfig {
  position: Vector3
  target: Vector3
  fov?: number
  near?: number
  far?: number
}

export interface LightConfig {
  type: 'ambient' | 'directional' | 'point' | 'spot' | 'hemisphere'
  color: string
  intensity: number
  position?: Vector3
  target?: Vector3
  shadows?: boolean
}

// 模型相关类型
export interface ModelData {
  id: string
  name: string
  url: string
  type: 'gltf' | 'glb' | 'fbx' | 'obj'
  size: number
  thumbnail?: string
  metadata?: {
    vertices: number
    faces: number
    materials: number
    animations: string[]
  }
}

export interface ModelUploadProgress {
  loaded: number
  total: number
  percentage: number
}

export interface ModelProps {
  url: string
  position?: Vector3
  rotation?: Euler
  scale?: number | Vector3
  animations?: string[]
  autoPlay?: boolean
  loop?: boolean
}

// 材质和纹理类型
export interface MaterialConfig {
  type: 'basic' | 'standard' | 'physical' | 'toon' | 'lambert' | 'phong'
  color?: string
  roughness?: number
  metalness?: number
  transparent?: boolean
  opacity?: number
  map?: string
  normalMap?: string
  roughnessMap?: string
  metalnessMap?: string
  envMap?: THREE.Texture
}

export interface TextureConfig {
  url: string
  wrapS?: THREE.Wrapping
  wrapT?: THREE.Wrapping
  repeat?: [number, number]
  offset?: [number, number]
  rotation?: number
  flipY?: boolean
}

// 动画相关类型
export interface AnimationConfig {
  name: string
  duration: number
  loop: boolean
  clampWhenFinished?: boolean
  crossFadeFrom?: string
  crossFadeDuration?: number
}

export interface TweenConfig {
  from: Record<string, number>
  to: Record<string, number>
  duration: number
  easing?: string
  onUpdate?: (object: Record<string, number>) => void
  onComplete?: () => void
}

// 后处理效果类型
export interface PostProcessingConfig {
  bloom?: {
    intensity: number
    threshold: number
    radius: number
  }
  ssao?: {
    intensity: number
    radius: number
    bias: number
  }
  outline?: {
    thickness: number
    color: string
  }
  colorGrading?: {
    exposure: number
    contrast: number
    saturation: number
    temperature: number
  }
}

// 性能监控类型
export interface PerformanceMetrics {
  fps: number
  memoryUsage: number
  drawCalls: number
  triangles: number
  points: number
  lines: number
  frame: number
}

export interface PerformanceConfig {
  antialias: boolean
  shadows: boolean
  shadowMapSize: number
  pixelRatio: number
  powerPreference: 'default' | 'high-performance' | 'low-power'
  logarithmicDepthBuffer: boolean
}

// 交互相关类型
export interface InteractionEvent {
  type: 'click' | 'hover' | 'drag' | 'wheel'
  object: THREE.Object3D
  point: Vector3
  uv?: THREE.Vector2
  face?: THREE.Face
  distance: number
}

export interface DragState {
  isDragging: boolean
  startPosition: Vector3
  currentPosition: Vector3
  offset: Vector3
}

export interface ControlsConfig {
  enablePan: boolean
  enableZoom: boolean
  enableRotate: boolean
  autoRotate: boolean
  autoRotateSpeed: number
  dampingFactor: number
  minDistance: number
  maxDistance: number
  minPolarAngle: number
  maxPolarAngle: number
}

// 场景状态管理类型
export interface SceneState {
  isLoading: boolean
  loadingProgress: number
  camera: CameraConfig
  lights: LightConfig[]
  models: ModelData[]
  selectedModel: string | null
  activeAnimation: string | null
  performance: PerformanceMetrics
  postProcessing: PostProcessingConfig
  controls: ControlsConfig
}

export interface SceneActions {
  setLoading: (loading: boolean) => void
  setLoadingProgress: (progress: number) => void
  updateCamera: (config: Partial<CameraConfig>) => void
  addLight: (light: LightConfig) => void
  removeLight: (index: number) => void
  updateLight: (index: number, config: Partial<LightConfig>) => void
  addModel: (model: ModelData) => void
  removeModel: (id: string) => void
  selectModel: (id: string | null) => void
  setActiveAnimation: (animation: string | null) => void
  updatePerformance: (metrics: PerformanceMetrics) => void
  updatePostProcessing: (config: Partial<PostProcessingConfig>) => void
  updateControls: (config: Partial<ControlsConfig>) => void
  reset: () => void
}

// 文件上传类型
export interface FileUploadConfig {
  accept: string[]
  maxSize: number
  multiple: boolean
}

export interface UploadedFile {
  file: File
  url: string
  type: string
  size: number
}

// API 相关类型
export interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  error?: string
}

export interface ModelUploadResponse {
  id: string
  url: string
  thumbnail: string
  metadata: ModelData['metadata']
}

// Leva 控制面板类型
export interface LevaControls {
  [key: string]: {
    value: any
    min?: number
    max?: number
    step?: number
    options?: string[] | Record<string, any>
  }
}

// 导出所有类型的联合类型
export type SceneStore = SceneState & SceneActions
