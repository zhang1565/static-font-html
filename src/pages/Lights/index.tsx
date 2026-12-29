import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { readGift } from '../Winter/gift'
import { createScene } from './scene'
import styles from './Lights.module.scss'

// 预演与真实零点使用独立时间，预演结束后恢复本地跨年倒计时。
export default function Lights() {
  const [params] = useSearchParams()
  const gift = readGift(params.get('gift'))
  const canvas = useRef<HTMLCanvasElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const scene = useRef<ReturnType<typeof createScene> | null>(null)
  const preview = useRef(0)
  const [count, setCount] = useState('')
  const [playing, setPlaying] = useState(false)
  const [message, setMessage] = useState(false)

  useEffect(() => {
    const surface = canvas.current!
    const view = createScene(surface)
    scene.current = view
    let year = new Date().getFullYear() + 1
    let fired = false
    let delivered = false
    function tick() {
      const now = Date.now()
      const midnight = new Date(year, 0, 1).getTime()
      if (midnight - now <= 10000) {
        preview.current = 0
      }
      const remaining = (preview.current || midnight) - now
      const seconds = Math.ceil(remaining / 1000)
      if (remaining < -14000) {
        if (!preview.current) {
          year++
        }
        preview.current = 0
        fired = false
        delivered = false
        setPlaying(false)
        view.title('')
        return
      }
      if (seconds <= 10) {
        setPlaying(true)
        setCount(seconds > 0 ? '倒计时 ' + seconds : '新年快乐')
        if (seconds > 0) {
          view.title(String(seconds))
          fired = false
        } else {
          if (!fired) {
            fired = true
            view.celebrate()
          }
          view.title(seconds > -4 ? String(year) : '新年快乐')
          if (seconds <= -7 && !delivered) {
            delivered = true
            setMessage(true)
          }
        }
      } else {
        const days = Math.floor(seconds / 86400)
        const time = [3600, 60, 1].map(unit => {
          const value = Math.floor(seconds / unit) % (unit === 3600 ? 24 : 60)
          return String(value).padStart(2, '0')
        })
        setCount('距 ' + year + ' 年 · ' + days + ' 天 ' + time.join(':'))
      }
    }
    tick()
    const timer = setInterval(tick, 150)
    return () => {
      clearInterval(timer)
      view.stop()
    }
  }, [])

  const drag = useRef({ x: 0, y: 0, moved: false })
  return (
    <div className={styles.city}>
      <canvas ref={canvas} aria-label="拖动环顾城市，点击放烟花"
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId)
          drag.current = { x: event.clientX, y: event.clientY, moved: false }
        }}
        onPointerMove={event => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
            return
          }
          const dx = event.clientX - drag.current.x
          const dy = event.clientY - drag.current.y
          if (drag.current.moved || Math.hypot(dx, dy) > 4) {
            scene.current?.rotate(dx, dy)
            drag.current = { x: event.clientX, y: event.clientY, moved: true }
          }
        }}
        onPointerUp={event => {
          if (!drag.current.moved) {
            scene.current?.burst(event.clientX, Math.min(event.clientY, innerHeight * .46))
          }
        }}
      />
      <header>
        <h1>今夜，万家灯火</h1>
        <span>{count}</span>
      </header>
      {message && (
        <section>
          {gift ? <>
            <strong>致 {gift.to}</strong>
            <p>{gift.message}</p>
            <footer>—— {gift.from}</footer>
          </> : <p>请朋友重新发送完整的祝福链接。</p>}
          <button onClick={() => setMessage(false)}>继续看烟花</button>
        </section>
      )}
      <aside>
        <p>拖动环顾夜景　·　轻点绽放烟花</p>
        <button onClick={() => dialog.current?.showModal()}>放孔明灯</button>
        <button disabled={playing} onClick={() => {
          preview.current = Date.now() + 10000
          setMessage(false)
        }}>{playing ? '演出中' : '立即跨年'}</button>
        <button onClick={() => setMessage(true)}>看祝福</button>
      </aside>
      <dialog ref={dialog}>
        <form method="dialog" onSubmit={event => {
          const wish = String(new FormData(event.currentTarget).get('wish')).trim()
          scene.current?.release(wish)
          event.currentTarget.reset()
        }}>
          <label>写下新年心愿<input name="wish" required maxLength={20} placeholder="愿所念皆如愿" /></label>
          <button type="button" onClick={() => dialog.current?.close()}>取消</button>
          <button>放飞</button>
        </form>
      </dialog>
    </div>
  )
}
