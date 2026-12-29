import { useEffect, useRef } from 'react'
import styles from '../Winter.module.scss'

// 静态星空和雪松只在视口尺寸改变时重绘，极光和雪花由独立图层运动。
export default function Night() {
  const scene = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = scene.current!
    const ctx = canvas.getContext('2d')!
    function paint() {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      const scale = Math.min(devicePixelRatio, 2)
      canvas.width = width * scale
      canvas.height = height * scale
      ctx.scale(scale, scale)
      for (let i = 0; i < width * height / 900; i++) {
        const x = Math.random() * width
        const y = Math.random() * height
        ctx.fillStyle = 'rgba(255,255,255,' + Math.random() + ')'
        ctx.fillRect(x, y, 1.4, 1.4)
        if (i % 35 === 0) {
          ctx.fillRect(x - 3, y, 7, 0.8)
          ctx.fillRect(x, y - 4, 0.8, 9)
        }
      }
      const moonX = width * .83
      const moonY = width < 640 ? 76 : height * .16
      const radius = Math.min(width * .045, 44)
      ctx.shadowBlur = 48
      ctx.shadowColor = '#ffe6b7'
      ctx.fillStyle = '#fff4da'
      ctx.beginPath()
      ctx.arc(moonX, moonY, radius, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.globalCompositeOperation = 'destination-out'
      ctx.beginPath()
      ctx.arc(moonX - radius * .48, moonY - radius * .38, radius, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalCompositeOperation = 'source-over'

      // 远景到近景逐层加深，两侧高、中间低，留出信纸的阅读空间。
      const layers = ['#547daa', '#32547d', '#182f56', '#091832']
      layers.forEach((color, layer) => {
        for (let x = -10; x < width + 30; x += 4 + Math.random() * layer * 6) {
          const edge = Math.abs(x / width - .5) * 2
          const base = height * (.74 + layer * .095 - edge * .12) + 16 * Math.sin(x / 68 + layer)
          const size = (22 + Math.random() * 55) * (1 + layer * edge ** 4)
          ctx.fillStyle = color
          ctx.fillRect(x - 12, base - 2, 25, height)
          ctx.fillRect(x, base - size, 1.5, size)
          for (let j = 1; j <= 20; j++) {
            const y = base - size + size * j / 20
            const spread = size * j / 100
            for (const side of [-1, 1]) {
              ctx.beginPath()
              ctx.moveTo(x, y - size * .08)
              ctx.lineTo(x + side * spread * (.55 + Math.random() * .55), y + spread * .3)
              ctx.lineTo(x, y + size * .05)
              ctx.fill()
            }
          }
        }
      })
    }
    const observer = new ResizeObserver(paint)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [])

  return (
    <div className={styles.night} aria-hidden="true">
      <div className={styles.aurora} />
      <canvas ref={scene} />
      <i />
    </div>
  )
}
