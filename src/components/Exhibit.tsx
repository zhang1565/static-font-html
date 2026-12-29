import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { projects } from '@/router/projects'
import styles from './Exhibit.module.scss'

// 作品共用返回入口、主题色和标题，直接访问分享链接也能回首页。
export default function Exhibit({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const project = projects.find(item => item.path === pathname.toLowerCase().replace(/\/$/, ''))
  return (
    <main className={styles.page}>
      <Link to="/">← 返回实验室</Link>
      <section style={{ backgroundColor: project?.color }}>
        <h1>{project?.title}</h1>
        {children}
      </section>
    </main>
  )
}
