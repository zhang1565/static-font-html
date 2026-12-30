import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  ChartNoAxesColumn,
  Route as RouteIcon,
  UserRound,
  Settings as Gear,
} from 'lucide-react'
import { get, set } from 'idb-keyval'
import {
  dark,
  diff,
  initial,
  key,
  schema,
  migrate,
  type Data,
} from './services/plan'
import { build, loadCourse, type Lesson } from './services/course'
import Calendar from './components/Calendar'
import Day from './components/Day'
import Settings from './components/Settings'
import { Reports, Route } from './components/Reports'
import s from './Study.module.scss'
const tabs = ['日历', '路线', '统计', '我的']
const icons = [CalendarDays, RouteIcon, ChartNoAxesColumn, UserRound]
const storage = 'study182'
const system = matchMedia('(prefers-color-scheme: dark)')

// 页面独立加载课程和本机快照，避免在读取失败时覆盖原数据。
export default function Study() {
  const [now, setNow] = useState(new Date())
  const today = key(now)
  const clock = now.toTimeString().slice(0, 5)
  const [selected, select] = useState('')
  const day = selected || today
  const [tab, show] = useState(0)
  const [data, update] = useState<Data>()
  const [lessons, load] = useState<Lesson[]>([])
  const [error, warn] = useState('')
  const [first, welcome] = useState(false)
  useEffect(() => {
    let active = true
    const manifest = document.createElement('link')
    manifest.rel = 'manifest'
    manifest.href = './study.webmanifest'
    document.head.append(manifest)
    const icon = document.createElement('link')
    icon.rel = 'apple-touch-icon'
    icon.href = './study-180.png'
    document.head.append(icon)
    const title = document.title
    document.title = '进阶计划 · 182 Days'
    async function init() {
      try {
        const [stored, course] = await Promise.all([get(storage), loadCourse()])
        if (!active) {
          return
        }
        load(course)
        welcome(!stored)
        update(stored ? migrate(stored) : initial())
      } catch {
        warn('课程或本地记录读取失败，请检查存储权限并刷新。')
      }
    }
    init()
    const refresh = () => setNow(new Date())
    const interval = setInterval(refresh, 1000)
    document.addEventListener('visibilitychange', refresh)
    system.addEventListener('change', refresh)
    if (import.meta.env.PROD && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('./study-sw.js')
        .catch(() => warn('离线缓存不可用'))
    }
    return () => {
      manifest.remove()
      icon.remove()
      document.title = title
      active = false
      clearInterval(interval)
      document.removeEventListener('visibilitychange', refresh)
      system.removeEventListener('change', refresh)
    }
  }, [])
  const plan = useMemo(
    () => (data ? build(data, lessons) : null),
    [data, lessons],
  )
  const prefs = data?.prefs ?? initial().prefs
  const night = dark(prefs, clock, system.matches)
  if (!data || !plan) {
    return (
      <div
        style={{
          color: 'var(--study-ink)',
          background: 'var(--study-bg)',
          minHeight: '100vh',
        }}
      >
        {error || '载入学习计划…'}
      </div>
    )
  }
  function save(patch: Partial<Data>) {
    if (!data) {
      return
    }
    const next = schema.parse({ ...data, ...patch })
    update(next)
    welcome(false)
    set(storage, next)
      .then(() => {
        try {
          const { 主题, 日间, 夜间 } = next.prefs
          localStorage.setItem(
            'study-theme',
            JSON.stringify({ 主题, 日间, 夜间 }),
          )
        } catch {
          warn('主题偏好未缓存')
        }
      })
      .catch(() => {
        update(data)
        warn('写入失败，已回滚。请检查空间并导出备份。')
      })
  }
  function go(date: string) {
    if (tab !== 0) {
      window.scrollTo(0, 0)
    }
    select(date === today ? '' : date)
    show(0)
  }
  const view = { data, day, today, go, save, plan, lessons }
  return (
    <div className={s.app} data-dark={night}>
      <main>
        <header>
          <h1>进阶计划</h1>Java 全栈 × AI
          <button aria-label="设置" onClick={() => show(3)}>
            <Gear />
          </button>
        </header>
        {error && <p role="alert">{error}</p>}
        {first && tab === 0 && (
          <button onClick={() => show(3)}>
            首次设置 · 起日 {prefs.起日} / 训练周期 ›
          </button>
        )}
        {diff(today, data.backup) >= 7 && (
          <button onClick={() => show(3)}>已满七天，请备份</button>
        )}
        {prefs.启用提醒 &&
          clock >= prefs.提醒 &&
          plan.days[today]?.some((t) => !data.done[t.id]) && (
            <button onClick={() => go(today)}>
              今日学习提醒 · 还有任务待完成
            </button>
          )}
        {tab === 0 && (
          <div className={s.columns}>
            <Calendar {...view} />
            <Day key={day} {...view} />
          </div>
        )}
        {tab === 1 && <Route {...view} />}
        {tab === 2 && (
          <>
            <Calendar {...view} />
            <Reports {...view} />
          </>
        )}
        {tab === 3 && <Settings {...view} />}
      </main>
      <nav>
        {tabs.map((name, index) => {
          const Icon = icons[index]
          return (
            <button
              key={name}
              aria-current={tab === index}
              onClick={() => {
                show(index)
                window.scrollTo(0, 0)
              }}
            >
              <Icon />
              {name}
            </button>
          )
        })}
      </nav>
    </div>
  )
}
