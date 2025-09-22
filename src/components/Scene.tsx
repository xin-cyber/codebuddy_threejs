import React, { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { 
  OrbitControls, 
  Environment, 
  Grid,
  GizmoHelper,
  GizmoViewport,
  Stats
} from '@react-three/drei'
import { EffectComposer, Bloom, SSAO, Outline } from '@react-three/postprocessing'
import * as THREE from 'three'
import { useSceneStore } from '@stores/sceneStore'
import PerformanceMonitor, { DetailedPerformancePanel } from './PerformanceMonitor'
import StatsPanel from './StatsPanel'
import LoadingScreen from './LoadingScreen'

interface SceneProps {
  children?: React.ReactNode
  className?: string
  enableControls?: boolean
  enableEnvironment?: boolean
  enableGrid?: boolean
  enableGizmo?: boolean
  enablePostProcessing?: boolean
}

// 场景光照组件
const SceneLights: React.FC = () => {
  const { lights } = useSceneStore()

  return (
    <>
      {lights.map((light, index) => {
        switch (light.type) {
          case 'ambient':
            return <ambientLight key={index} color={light.color} intensity={light.intensity} />
          
          case 'directional':
            return (
              <directionalLight
                key={index}
                color={light.color}
                intensity={light.intensity}
                position={[
                  light.position?.x || 0,
                  light.position?.y || 10,
                  light.position?.z || 0
                ]}
                castShadow={light.shadows}
                shadow-mapSize-width={2048}
                shadow-mapSize-height={2048}
                shadow-camera-far={50}
                shadow-camera-left={-10}
                shadow-camera-right={10}
                shadow-camera-top={10}
                shadow-camera-bottom={-10}
              />
            )
          
          case 'point':
            return (
              <pointLight
                key={index}
                color={light.color}
                intensity={light.intensity}
                position={[
                  light.position?.x || 0,
                  light.position?.y || 5,
                  light.position?.z || 0
                ]}
                castShadow={light.shadows}
              />
            )
          
          case 'spot':
            return (
              <spotLight
                key={index}
                color={light.color}
                intensity={light.intensity}
                position={[
                  light.position?.x || 0,
                  light.position?.y || 10,
                  light.position?.z || 0
                ]}
                castShadow={light.shadows}
                angle={Math.PI / 6}
                penumbra={1}
              />
            )
          
          case 'hemisphere':
            return (
              <hemisphereLight
                key={index}
                skyColor={light.color}
                groundColor="#444444"
                intensity={light.intensity}
              />
            )
          
          default:
            return null
        }
      })}
    </>
  )
}

// 后处理效果组件
const PostProcessingEffects: React.FC = () => {
  const { postProcessing } = useSceneStore()

  return (
    <EffectComposer>
      {postProcessing.bloom.enabled && (
        <Bloom
          intensity={postProcessing.bloom.intensity}
          threshold={postProcessing.bloom.threshold}
          radius={postProcessing.bloom.radius}
        />
      )}
      
      {postProcessing.ssao.enabled && (
        <SSAO
          intensity={postProcessing.ssao.intensity}
          radius={postProcessing.ssao.radius}
          bias={postProcessing.ssao.bias}
        />
      )}
      
      {postProcessing.outline.enabled && (
        <Outline
          blur
          visibleEdgeColor={postProcessing.outline.color}
          hiddenEdgeColor={postProcessing.outline.color}
          thickness={postProcessing.outline.thickness}
        />
      )}
    </EffectComposer>
  )
}

// 场景控制器组件
const SceneControls: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  const { controls, camera } = useSceneStore()

  if (!enabled) return null

  return (
    <OrbitControls
      enablePan={controls.enablePan}
      enableZoom={controls.enableZoom}
      enableRotate={controls.enableRotate}
      autoRotate={controls.autoRotate}
      autoRotateSpeed={controls.autoRotateSpeed}
      dampingFactor={controls.dampingFactor}
      enableDamping
      minDistance={controls.minDistance}
      maxDistance={controls.maxDistance}
      target={camera.target}
    />
  )
}

// 主场景组件
const Scene: React.FC<SceneProps> = ({
  children,
  className = 'canvas-container',
  enableControls = true,
  enableEnvironment = true,
  enableGrid = false,
  enableGizmo = false,
  enablePostProcessing = true,
}) => {
  const { camera, ui } = useSceneStore()

  return (
    <div className={className}>
      <Canvas
        camera={{
          position: camera.position,
          fov: camera.fov,
        }}
        shadows
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1,
          shadowMap: {
            enabled: true,
            type: THREE.PCFSoftShadowMap,
          },
        }}
        onCreated={({ gl }) => {
          gl.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        }}
      >
        {/* 性能监控（纯逻辑，不渲染DOM） */}
        <PerformanceMonitor enabled={ui.showPerformancePanel} />

        {/* 场景光照 */}
        <SceneLights />

        {/* 环境贴图 */}
        {enableEnvironment && (
          <Environment preset="sunset" background />
        )}

        {/* 网格 */}
        {enableGrid && (
          <Grid
            position={[0, -0.01, 0]}
            args={[10.5, 10.5]}
            cellSize={0.6}
            cellThickness={1}
            cellColor="#6f6f6f"
            sectionSize={3.3}
            sectionThickness={1.5}
            sectionColor="#9d4b4b"
            fadeDistance={25}
            fadeStrength={1}
            followCamera={false}
            infiniteGrid={true}
          />
        )}

        {/* 控制器 */}
        <SceneControls enabled={enableControls} />

        {/* 子组件 */}
        <Suspense fallback={null}>
          {children}
        </Suspense>

        {/* 后处理效果 */}
        {enablePostProcessing && <PostProcessingEffects />}

        {/* 辅助工具 */}
        {enableGizmo && (
          <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
            <GizmoViewport 
              axisColors={['red', 'green', 'blue']}
              labelColor="white"
            />
          </GizmoHelper>
        )}
      </Canvas>

      {/* UI 叠加层 */}
      <div className="ui-overlay">
        {/* 详细性能面板 */}
        <DetailedPerformancePanel />
      </div>

      {/* Stats.js 性能面板（Canvas外部） */}
      <StatsPanel enabled={ui.showPerformancePanel} position="top-right" />
    </div>
  )
}

export default Scene
