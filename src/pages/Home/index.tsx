import { Link } from 'react-router-dom'
import { projects } from '@/router/projects'
import Landscape from './components/Landscape'
import cat from './cat.svg'
import styles from './Home.module.scss'

// 首页只展示已注册的作品，清单为空时不渲染占位链接。
export default function Home() {
  return (
    <main className={styles.home}>
      <header>
        <img src={cat} alt="" />
        404 LAB
      </header>
      <section className={styles.banner}>
        <Landscape />
        <div>
          <h1>网页实验室</h1>
          <p>收集一些好玩、好用的网页小作品。</p>
        </div>
      </section>
      <h2>全部作品 <small>{projects.length}</small></h2>
      {projects.length === 0 ? (
        <section className={styles.empty}>
          <svg aria-hidden="true" width="64" height="52" viewBox="0 0 32 26" shapeRendering="crispEdges">
            <path fill="#253341" d="M1 3h12v2h3v1h14v6h2v3h-1v4h-1v5H0V3z"/>
            <path fill="#ffb34d" d="M2 5h10v2h3v1h13v4H4v4H2z"/>
            <path fill="#fff" d="M7 10h18v3H7z"/>
            <path fill="#ffdb78" d="M6 14h24v1h-1v4h-1v3H3v-3h1v-3h2z"/>
            <path fill="#253341" d="M13 16h1v2h-1zm6 0h1v2h-1zm-4 2h3v1h-3z"/>
          </svg>
          <p>还没有作品</p>
        </section>
      ) : (
        <div className={styles.gallery}>
          {projects.map(({ path, title, description, icon, color }) => (
            <Link key={path} to={path} style={{ backgroundColor: color }}>
              <span aria-hidden="true">↗</span>
              <strong>{icon}　{title}</strong>
              <p>{description}</p>
            </Link>
          ))}
        </div>
      )}
    </main>
  )
}
