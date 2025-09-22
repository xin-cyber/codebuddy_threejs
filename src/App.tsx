import React, { Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Canvas } from '@react-three/fiber'
import LoadingScreen from '@components/LoadingScreen'

// 懒加载页面组件
const HomePage = React.lazy(() => import('@/pages/HomePage'))
const ModelViewerPage = React.lazy(() => import('@/pages/ModelViewerPage'))
const DemoPage = React.lazy(() => import('@/pages/DemoPage'))

function App() {
  return (
    <Router>
      <div className="w-full min-h-screen bg-scene-dark">
        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/viewer" element={<ModelViewerPage />} />
            <Route path="/demo" element={<DemoPage />} />
          </Routes>
        </Suspense>
      </div>
    </Router>
  )
}

export default App
