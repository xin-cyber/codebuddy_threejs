import React, { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import Stats from 'stats.js'
import { useSceneStore } from '@stores/sceneStore'

interface PerformanceMonitorProps {
  enabled?: boolean
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
}

// 纯逻辑组件，只负责性能数据更新，不渲染DOM
const PerformanceMonitor: React.FC<PerformanceMonitorProps> = ({
  enabled = true,
}) => {
  const { gl } = useThree()
  const { updatePerformance, ui } = useSceneStore()

  // 更新性能数据
  useFrame(() => {
    if (!enabled || !ui.showPerformancePanel) return

    // 获取渲染信息
    const info = gl.info
    const memory = (performance as any).memory

    // 更新性能指标到状态管理
    updatePerformance({
      fps: Math.round(1000 / (performance.now() - (window as any).lastTime || 16)),
      memoryUsage: memory ? Math.round(memory.usedJSHeapSize / 1048576) : 0,
      drawCalls: info.render.calls,
      triangles: info.render.triangles,
      points: info.render.points,
      lines: info.render.lines,
      frame: info.render.frame,
    })

    ;(window as any).lastTime = performance.now()
  })

  return null
}

// 详细性能面板组件
export const DetailedPerformancePanel: React.FC = () => {
  const { performance, ui } = useSceneStore()

  if (!ui.showPerformancePanel) {
    return null
  }

  return (
    <div className="performance-indicator">
      <div className="space-y-1">
        <div className="flex justify-between items-center">
          <span className="text-green-400">FPS:</span>
          <span className={performance.fps < 30 ? 'text-red-400' : 'text-white'}>
            {performance.fps}
          </span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-blue-400">内存:</span>
          <span className="text-white">{performance.memoryUsage}MB</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-yellow-400">绘制调用:</span>
          <span className="text-white">{performance.drawCalls}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-purple-400">三角形:</span>
          <span className="text-white">{performance.triangles.toLocaleString()}</span>
        </div>
        
        {performance.points > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-orange-400">点:</span>
            <span className="text-white">{performance.points.toLocaleString()}</span>
          </div>
        )}
        
        {performance.lines > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-cyan-400">线:</span>
            <span className="text-white">{performance.lines.toLocaleString()}</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default PerformanceMonitor
