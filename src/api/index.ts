import type { ModelData, ApiResponse } from '@types/index'

// API基础配置
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'
const API_TIMEOUT = 10000

// HTTP客户端类
class ApiClient {
  private baseURL: string
  private timeout: number

  constructor(baseURL: string = API_BASE_URL, timeout: number = API_TIMEOUT) {
    this.baseURL = baseURL
    this.timeout = timeout
  }

  // 通用请求方法
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`
    
    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    }

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), this.timeout)

      const response = await fetch(url, {
        ...config,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      
      return {
        success: true,
        data,
      }
    } catch (error) {
      console.error(`API请求失败 [${endpoint}]:`, error)
      
      return {
        success: false,
        error: error instanceof Error ? error.message : '网络请求失败',
      }
    }
  }

  // GET请求
  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' })
  }

  // POST请求
  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  // PUT请求
  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    })
  }

  // DELETE请求
  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' })
  }

  // 文件上传
  async upload<T>(
    endpoint: string,
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<ApiResponse<T>> {
    return new Promise((resolve) => {
      const formData = new FormData()
      formData.append('file', file)

      const xhr = new XMLHttpRequest()

      // 上传进度监听
      if (onProgress) {
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const progress = (event.loaded / event.total) * 100
            onProgress(progress)
          }
        })
      }

      // 完成处理
      xhr.addEventListener('loadend', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const data = JSON.parse(xhr.responseText)
            resolve({ success: true, data })
          } catch {
            resolve({ success: false, error: '响应解析失败' })
          }
        } else {
          resolve({ 
            success: false, 
            error: `上传失败: ${xhr.status} ${xhr.statusText}` 
          })
        }
      })

      // 错误处理
      xhr.addEventListener('error', () => {
        resolve({ success: false, error: '网络错误' })
      })

      // 超时处理
      xhr.addEventListener('timeout', () => {
        resolve({ success: false, error: '请求超时' })
      })

      xhr.timeout = this.timeout
      xhr.open('POST', `${this.baseURL}${endpoint}`)
      xhr.send(formData)
    })
  }
}

// 创建API客户端实例
const apiClient = new ApiClient()

// 模型相关API
export const modelApi = {
  // 获取模型列表
  getModels: async (): Promise<ApiResponse<ModelData[]>> => {
    // 在实际应用中，这里会调用真实的API
    // 现在返回模拟数据
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: [],
        })
      }, 500)
    })
  },

  // 获取单个模型详情
  getModel: async (id: string): Promise<ApiResponse<ModelData>> => {
    return apiClient.get<ModelData>(`/models/${id}`)
  },

  // 上传模型
  uploadModel: async (
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<ApiResponse<ModelData>> => {
    return apiClient.upload<ModelData>('/models/upload', file, onProgress)
  },

  // 更新模型信息
  updateModel: async (id: string, data: Partial<ModelData>): Promise<ApiResponse<ModelData>> => {
    return apiClient.put<ModelData>(`/models/${id}`, data)
  },

  // 删除模型
  deleteModel: async (id: string): Promise<ApiResponse<void>> => {
    return apiClient.delete<void>(`/models/${id}`)
  },

  // 生成模型缩略图
  generateThumbnail: async (id: string): Promise<ApiResponse<{ thumbnail: string }>> => {
    return apiClient.post<{ thumbnail: string }>(`/models/${id}/thumbnail`)
  },
}

// 文件相关API
export const fileApi = {
  // 验证文件
  validateFile: async (file: File): Promise<ApiResponse<{ valid: boolean; message?: string }>> => {
    const supportedTypes = ['model/gltf-binary', 'model/gltf+json', 'application/octet-stream']
    const supportedExtensions = ['.gltf', '.glb', '.fbx', '.obj']
    
    const extension = '.' + file.name.split('.').pop()?.toLowerCase()
    
    return new Promise((resolve) => {
      setTimeout(() => {
        if (!supportedExtensions.includes(extension)) {
          resolve({
            success: true,
            data: {
              valid: false,
              message: `不支持的文件格式: ${extension}`,
            },
          })
          return
        }

        if (file.size > 100 * 1024 * 1024) { // 100MB
          resolve({
            success: true,
            data: {
              valid: false,
              message: '文件大小超过100MB限制',
            },
          })
          return
        }

        resolve({
          success: true,
          data: { valid: true },
        })
      }, 200)
    })
  },

  // 获取文件信息
  getFileInfo: async (url: string): Promise<ApiResponse<{ size: number; type: string }>> => {
    try {
      const response = await fetch(url, { method: 'HEAD' })
      const size = parseInt(response.headers.get('content-length') || '0')
      const type = response.headers.get('content-type') || 'unknown'
      
      return {
        success: true,
        data: { size, type },
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : '获取文件信息失败',
      }
    }
  },
}

// 用户相关API
export const userApi = {
  // 获取用户信息
  getProfile: async (): Promise<ApiResponse<{ id: string; name: string; email: string }>> => {
    return apiClient.get('/user/profile')
  },

  // 获取用户使用统计
  getUsageStats: async (): Promise<ApiResponse<{
    modelsUploaded: number
    storageUsed: number
    storageLimit: number
  }>> => {
    return apiClient.get('/user/stats')
  },
}

// 系统相关API
export const systemApi = {
  // 获取系统状态
  getStatus: async (): Promise<ApiResponse<{
    status: 'online' | 'maintenance'
    version: string
    features: string[]
  }>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            status: 'online',
            version: '1.0.0',
            features: ['模型上传', '实时预览', '3D交互', '性能监控'],
          },
        })
      }, 300)
    })
  },

  // 获取支持的文件格式
  getSupportedFormats: async (): Promise<ApiResponse<{
    formats: Array<{
      extension: string
      mimeType: string
      description: string
      features: string[]
    }>
  }>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            formats: [
              {
                extension: '.gltf',
                mimeType: 'model/gltf+json',
                description: 'GL传输格式 (JSON)',
                features: ['几何体', '材质', '动画', '场景图'],
              },
              {
                extension: '.glb',
                mimeType: 'model/gltf-binary',
                description: 'GL传输格式 (二进制)',
                features: ['几何体', '材质', '动画', '场景图', '纹理内嵌'],
              },
              {
                extension: '.fbx',
                mimeType: 'application/octet-stream',
                description: 'Autodesk FBX',
                features: ['几何体', '材质', '动画', '骨骼'],
              },
              {
                extension: '.obj',
                mimeType: 'application/octet-stream',
                description: 'Wavefront OBJ',
                features: ['几何体', '材质'],
              },
            ],
          },
        })
      }, 200)
    })
  },
}

// 导出API客户端和所有API
export { apiClient }
export default {
  model: modelApi,
  file: fileApi,
  user: userApi,
  system: systemApi,
}
