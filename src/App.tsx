import { Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Home from '@/pages/Home'
import { projects } from '@/router/projects'

// 统一处理作品路由、加载提示和无效链接。
export default function App() {
  return (
    <Suspense
      fallback={
        location.hash.startsWith('#/study') ? (
          <div
            style={{
              background: 'var(--study-bg)',
              color: 'var(--study-ink)',
              minHeight: '100vh',
            }}
          >
            正在加载…
          </div>
        ) : (
          <main>正在加载…</main>
        )
      }
    >
      <Routes>
        <Route path="/" element={<Home />} />
        {projects.map(({ path, Page }) => (
          <Route key={path} path={path} element={<Page />} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
