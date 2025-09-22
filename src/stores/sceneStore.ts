import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { SceneStore, ModelData, LightConfig, PerformanceMetrics } from '@types/index'

interface SceneState {
  // 加载状态
  isLoading: boolean
  loadingProgress: number
  loadingMessage: string

  // 相机配置
  camera: {
    position: [number, number, number]
    target: [number, number, number]
    fov: number
  }

  // 光照配置
  lights: LightConfig[]

  // 模型管理
  models: ModelData[]
  selectedModel: string | null
  activeAnimation: string | null

  // 性能监控
  performance: PerformanceMetrics

  // 后处理效果
  postProcessing: {
    bloom: {
      enabled: boolean
      intensity: number
      threshold: number
      radius: number
    }
    ssao: {
      enabled: boolean
      intensity: number
      radius: number
      bias: number
    }
    outline: {
      enabled: boolean
      thickness: number
      color: string
    }
  }

  // 控制器配置
  controls: {
    enablePan: boolean
    enableZoom: boolean
    enableRotate: boolean
    autoRotate: boolean
    autoRotateSpeed: number
    dampingFactor: number
    minDistance: number
    maxDistance: number
  }

  // UI状态
  ui: {
    showPerformancePanel: boolean
    showControlPanel: boolean
    showModelLibrary: boolean
    theme: 'light' | 'dark'
  }
}

interface SceneActions {
  // 加载状态管理
  setLoading: (loading: boolean) => void
  setLoadingProgress: (progress: number, message?: string) => void

  // 相机控制
  updateCamera: (config: Partial<SceneState['camera']>) => void
  resetCamera: () => void

  // 光照管理
  addLight: (light: LightConfig) => void
  removeLight: (index: number) => void
  updateLight: (index: number, config: Partial<LightConfig>) => void
  resetLights: () => void

  // 模型管理
  addModel: (model: ModelData) => void
  removeModel: (id: string) => void
  updateModel: (id: string, updates: Partial<ModelData>) => void
  selectModel: (id: string | null) => void
  clearModels: () => void

  // 动画控制
  setActiveAnimation: (animation: string | null) => void

  // 性能监控
  updatePerformance: (metrics: Partial<PerformanceMetrics>) => void

  // 后处理效果
  updatePostProcessing: (config: Partial<SceneState['postProcessing']>) => void
  toggleBloom: () => void
  toggleSSAO: () => void
  toggleOutline: () => void

  // 控制器设置
  updateControls: (config: Partial<SceneState['controls']>) => void

  // UI控制
  updateUI: (config: Partial<SceneState['ui']>) => void
  togglePerformancePanel: () => void
  toggleControlPanel: () => void
  toggleModelLibrary: () => void
  toggleTheme: () => void

  // 重置
  reset: () => void
  resetScene: () => void
}

// 默认状态
const defaultState: SceneState = {
  isLoading: false,
  loadingProgress: 0,
  loadingMessage: '加载中...',

  camera: {
    position: [5, 5, 5],
    target: [0, 0, 0],
    fov: 75,
  },

  lights: [
    {
      type: 'ambient',
      color: '#404040',
      intensity: 0.4,
    },
    {
      type: 'directional',
      color: '#ffffff',
      intensity: 1,
      position: { x: 10, y: 10, z: 5 },
      shadows: true,
    },
  ],

  models: [],
  selectedModel: null,
  activeAnimation: null,

  performance: {
    fps: 0,
    memoryUsage: 0,
    drawCalls: 0,
    triangles: 0,
    points: 0,
    lines: 0,
    frame: 0,
  },

  postProcessing: {
    bloom: {
      enabled: false,
      intensity: 1,
      threshold: 1,
      radius: 0.5,
    },
    ssao: {
      enabled: false,
      intensity: 0.5,
      radius: 0.1,
      bias: 0.025,
    },
    outline: {
      enabled: false,
      thickness: 2,
      color: '#ffffff',
    },
  },

  controls: {
    enablePan: true,
    enableZoom: true,
    enableRotate: true,
    autoRotate: false,
    autoRotateSpeed: 2,
    dampingFactor: 0.05,
    minDistance: 1,
    maxDistance: 100,
  },

  ui: {
    showPerformancePanel: true,
    showControlPanel: true,
    showModelLibrary: false,
    theme: 'dark',
  },
}

export const useSceneStore = create<SceneState & SceneActions>()(
  devtools(
    persist(
      (set, get) => ({
        ...defaultState,

        // 加载状态管理
        setLoading: (loading) => set({ isLoading: loading }),
        setLoadingProgress: (progress, message) =>
          set({
            loadingProgress: progress,
            loadingMessage: message || get().loadingMessage,
          }),

        // 相机控制
        updateCamera: (config) =>
          set((state) => ({
            camera: { ...state.camera, ...config },
          })),
        resetCamera: () => set({ camera: defaultState.camera }),

        // 光照管理
        addLight: (light) =>
          set((state) => ({ lights: [...state.lights, light] })),
        removeLight: (index) =>
          set((state) => ({
            lights: state.lights.filter((_, i) => i !== index),
          })),
        updateLight: (index, config) =>
          set((state) => ({
            lights: state.lights.map((light, i) =>
              i === index ? { ...light, ...config } : light
            ),
          })),
        resetLights: () => set({ lights: defaultState.lights }),

        // 模型管理
        addModel: (model) =>
          set((state) => ({
            models: [...state.models, model],
          })),
        removeModel: (id) =>
          set((state) => ({
            models: state.models.filter((model) => model.id !== id),
            selectedModel: state.selectedModel === id ? null : state.selectedModel,
          })),
        updateModel: (id, updates) =>
          set((state) => ({
            models: state.models.map((model) =>
              model.id === id ? { ...model, ...updates } : model
            ),
          })),
        selectModel: (id) => set({ selectedModel: id }),
        clearModels: () => set({ models: [], selectedModel: null }),

        // 动画控制
        setActiveAnimation: (animation) => set({ activeAnimation: animation }),

        // 性能监控
        updatePerformance: (metrics) =>
          set((state) => ({
            performance: { ...state.performance, ...metrics },
          })),

        // 后处理效果
        updatePostProcessing: (config) =>
          set((state) => ({
            postProcessing: { ...state.postProcessing, ...config },
          })),
        toggleBloom: () =>
          set((state) => ({
            postProcessing: {
              ...state.postProcessing,
              bloom: {
                ...state.postProcessing.bloom,
                enabled: !state.postProcessing.bloom.enabled,
              },
            },
          })),
        toggleSSAO: () =>
          set((state) => ({
            postProcessing: {
              ...state.postProcessing,
              ssao: {
                ...state.postProcessing.ssao,
                enabled: !state.postProcessing.ssao.enabled,
              },
            },
          })),
        toggleOutline: () =>
          set((state) => ({
            postProcessing: {
              ...state.postProcessing,
              outline: {
                ...state.postProcessing.outline,
                enabled: !state.postProcessing.outline.enabled,
              },
            },
          })),

        // 控制器设置
        updateControls: (config) =>
          set((state) => ({
            controls: { ...state.controls, ...config },
          })),

        // UI控制
        updateUI: (config) =>
          set((state) => ({
            ui: { ...state.ui, ...config },
          })),
        togglePerformancePanel: () =>
          set((state) => ({
            ui: {
              ...state.ui,
              showPerformancePanel: !state.ui.showPerformancePanel,
            },
          })),
        toggleControlPanel: () =>
          set((state) => ({
            ui: {
              ...state.ui,
              showControlPanel: !state.ui.showControlPanel,
            },
          })),
        toggleModelLibrary: () =>
          set((state) => ({
            ui: {
              ...state.ui,
              showModelLibrary: !state.ui.showModelLibrary,
            },
          })),
        toggleTheme: () =>
          set((state) => ({
            ui: {
              ...state.ui,
              theme: state.ui.theme === 'light' ? 'dark' : 'light',
            },
          })),

        // 重置
        reset: () => set(defaultState),
        resetScene: () =>
          set({
            models: [],
            selectedModel: null,
            activeAnimation: null,
            camera: defaultState.camera,
            lights: defaultState.lights,
            postProcessing: defaultState.postProcessing,
          }),
      }),
      {
        name: 'scene-store',
        partialize: (state) => ({
          camera: state.camera,
          lights: state.lights,
          postProcessing: state.postProcessing,
          controls: state.controls,
          ui: state.ui,
        }),
      }
    ),
    { name: 'scene-store' }
  )
)
