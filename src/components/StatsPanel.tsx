import React, { useEffect, useRef } from 'react'
import Stats from 'stats.js'
import { useSceneStore } from '@stores/sceneStore'

interface StatsPanelProps {
  enabled?: boolean
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
}

const StatsPanel: React.FC<StatsPanelProps> = ({
  enabled = true,
  position = 'top-right'
}) => {
  const statsRef = useRef<Stats | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const { ui } = useSceneStore()

  // 初始化 Stats.js
  useEffect(() => {
    if (!enabled || !ui.showPerformancePanel) {
      // 清理现有的stats
      if (statsRef.current?.dom && statsRef.current.dom.parentNode) {
        statsRef.current.dom.parentNode.removeChild(statsRef.current.dom)
      }
      statsRef.current = null
      return
    }

    const stats = new Stats()
    statsRef.current = stats
    
    // 设置样式
    stats.dom.style.position = 'fixed'
    stats.dom.style.zIndex = '1000'
    
    // 设置位置
    switch (position) {
      case 'top-left':
        stats.dom.style.top = '80px' // 避开导航栏
        stats.dom.style.left = '16px'
        break
      case 'top-right':
        stats.dom.style.top = '80px' // 避开导航栏  
        stats.dom.style.right = '16px'
        break
      case 'bottom-left':
        stats.dom.style.bottom = '16px'
        stats.dom.style.left = '16px'
        break
      case 'bottom-right':
        stats.dom.style.bottom = '16px'
        stats.dom.style.right = '16px'
        break
    }

    // 添加到页面
    document.body.appendChild(stats.dom)

    // 动画循环
    const animate = () => {
      if (statsRef.current) {
        statsRef.current.update()
      }
      requestAnimationFrame(animate)
    }
    animate()

    return () => {
      if (stats.dom && stats.dom.parentNode) {
        stats.dom.parentNode.removeChild(stats.dom)
      }
    }
  }, [enabled, position, ui.showPerformancePanel])

  return (
    <div 
      ref={containerRef} 
      className="pointer-events-none fixed inset-0 z-50"
      style={{ display: enabled && ui.showPerformancePanel ? 'block' : 'none' }}
    />
  )
}

export default StatsPanel
