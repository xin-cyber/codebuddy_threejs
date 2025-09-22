# React Three.js 3D开发模板

一个基于 React + Three.js 的现代化3D应用开发模板，集成了完整的开发工具链和最佳实践。

## ✨ 特性

- 🎨 **现代化UI设计** - 基于 Tailwind CSS 的美观界面
- 🎮 **3D交互体验** - 完整的3D场景管理和交互系统
- 📱 **响应式设计** - 适配各种设备和屏幕尺寸
- ⚡ **性能优化** - 内置性能监控和优化策略
- 🔧 **开发工具** - 完整的调试和开发辅助工具
- 📦 **模型管理** - 支持多种3D模型格式的上传和管理
- 🎭 **动画系统** - 内置动画控制和播放功能
- 🌟 **后处理效果** - 支持 Bloom、SSAO 等视觉效果

## 🚀 快速开始

### 安装依赖

```bash
# 使用 yarn (推荐)
yarn install

# 或使用 npm
npm install
```

### 启动开发服务器

```bash
# 使用 yarn
yarn dev

# 或使用 npm
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

### 构建生产版本

```bash
# 使用 yarn
yarn build

# 或使用 npm
npm run build
```

## 📋 可用脚本

| 命令 | 描述 |
|------|------|
| `dev` | 启动开发服务器 |
| `build` | 构建生产版本 |
| `preview` | 预览生产构建 |
| `test` | 运行测试 |
| `test:ui` | 运行测试UI界面 |
| `type-check` | TypeScript 类型检查 |
| `lint` | 代码检查 |
| `lint:fix` | 自动修复代码问题 |
| `format` | 代码格式化 |

## 🏗️ 项目结构

```
src/
├── api/                 # API接口封装
├── assets/             # 静态资源
│   ├── models/         # 3D模型文件
│   ├── textures/       # 纹理贴图
│   └── audio/          # 音频文件
├── components/         # 可复用组件
│   ├── Scene.tsx       # 主3D场景组件
│   ├── ModelLoader.tsx # 模型加载器
│   ├── FileUploader.tsx# 文件上传组件
│   └── ...
├── hooks/              # 自定义Hooks
├── pages/              # 页面组件
│   ├── HomePage.tsx    # 首页
│   ├── ModelViewerPage.tsx # 模型查看器
│   └── DemoPage.tsx    # 演示页面
├── scenes/             # 3D场景组件
│   ├── BasicScene.tsx  # 基础场景
│   └── ParticleSystem.tsx # 粒子系统
├── stores/             # 状态管理
├── types/              # TypeScript类型定义
├── utils/              # 工具函数
└── App.tsx             # 主应用组件
```

## 🛠️ 技术栈

### 核心框架
- **React 18** - 现代化React框架
- **TypeScript** - 类型安全的JavaScript
- **Vite** - 快速的构建工具

### 3D渲染
- **Three.js** - 3D图形库
- **React Three Fiber** - React的Three.js渲染器
- **React Three Drei** - 有用的Three.js组件和helpers
- **React Three Postprocessing** - 后处理效果

### 状态管理
- **Zustand** - 轻量级状态管理
- **React Query** - 服务器状态管理
- **React Router** - 路由管理

### 样式和动画
- **Tailwind CSS** - 实用优先的CSS框架
- **Framer Motion** - 声明式动画库
- **Styled Components** - CSS-in-JS解决方案

### 开发工具
- **ESLint** - 代码检查
- **Prettier** - 代码格式化
- **Vitest** - 单元测试框架
- **Leva** - 3D调试面板

## 📁 支持的3D模型格式

| 格式 | 扩展名 | 描述 | 特性 |
|------|--------|------|------|
| glTF | `.gltf` | GL传输格式 (JSON) | 几何体、材质、动画、场景图 |
| glTF Binary | `.glb` | GL传输格式 (二进制) | 所有glTF特性 + 内嵌纹理 |
| FBX | `.fbx` | Autodesk FBX | 几何体、材质、动画、骨骼 |
| OBJ | `.obj` | Wavefront OBJ | 几何体、材质 |

## 🎯 核心功能

### 3D场景管理
- 多场景支持
- 相机控制
- 光照系统
- 环境贴图

### 模型交互
- 模型加载和显示
- 交互式操作 (点击、拖拽、悬停)
- 动画播放控制
- 材质编辑

### 性能优化
- 实时FPS监控
- 内存使用统计
- 渲染性能指标
- 自动LOD切换

### 后处理效果
- Bloom泛光效果
- SSAO环境光遮蔽
- 轮廓描边
- 颜色分级

## 🔧 配置说明

### 环境变量

创建 `.env` 文件并配置以下变量：

```env
# API基础URL
VITE_API_URL=http://localhost:8080/api

# 开发模式配置
VITE_DEV_MODE=true

# 性能监控
VITE_ENABLE_STATS=true
```

### Tailwind CSS

项目使用自定义的Tailwind配置，支持：
- 自定义颜色系统
- 响应式断点
- 动画效果
- 3D专用样式类

### TypeScript

严格的TypeScript配置确保类型安全：
- 严格模式启用
- 路径别名配置
- 完整的类型覆盖

## 🧪 测试

```bash
# 运行测试
yarn test

# 运行测试并显示覆盖率
yarn test --coverage

# 打开测试UI
yarn test:ui
```

## 📊 性能监控

应用内置了完整的性能监控系统：

- **FPS监控** - 实时帧率显示
- **内存使用** - JavaScript堆内存统计
- **渲染统计** - 绘制调用、三角形数量等
- **加载性能** - 模型加载时间和进度

## 🎨 自定义样式

### CSS变量

项目使用CSS变量系统，支持动态主题切换：

```css
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --primary: 221.2 83.2% 53.3%;
  /* ... */
}
```

### 组件样式

使用Tailwind CSS的实用类和自定义组件类：

```tsx
// 使用预定义的组件样式
<div className="ui-panel">内容</div>

// 组合实用类
<button className="btn-primary">按钮</button>
```

## 🔌 扩展指南

### 添加新的3D组件

1. 在 `src/components/` 创建组件文件
2. 使用React Three Fiber的钩子和组件
3. 添加TypeScript类型定义
4. 集成到主场景中

```tsx
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'

const MyComponent = () => {
  const meshRef = useRef()
  
  useFrame((state, delta) => {
    // 动画逻辑
  })
  
  return (
    <mesh ref={meshRef}>
      <boxGeometry />
      <meshStandardMaterial />
    </mesh>
  )
}
```

### 添加新的后处理效果

使用React Three Postprocessing：

```tsx
import { EffectComposer, CustomEffect } from '@react-three/postprocessing'

<EffectComposer>
  <CustomEffect />
</EffectComposer>
```

## 🤝 贡献指南

1. Fork项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

## 📝 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

- [Three.js](https://threejs.org/) - 3D图形库
- [React Three Fiber](https://github.com/pmndrs/react-three-fiber) - React Three.js渲染器
- [Tailwind CSS](https://tailwindcss.com/) - CSS框架
- [Framer Motion](https://www.framer.com/motion/) - 动画库

## 📞 支持

如果您有任何问题或建议，请通过以下方式联系：

- 创建 [Issue](https://github.com/yourusername/react-threejs-template/issues)
- 发送邮件到 your.email@example.com

---

⭐ 如果这个项目对您有帮助，请不要忘记给它一个星标！
# codebuddy_threejs
