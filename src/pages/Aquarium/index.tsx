import { useEffect, useRef } from 'react'
import Exhibit from '@/components/Exhibit'
import styles from './Tank.module.scss'

// 使用画布比例坐标，屏幕旋转后鱼群和饲料仍在缸内。
export default function Aquarium() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const tank = canvas.current!
    const context = tank.getContext('2d')!
    const fish = ['#ff9940', '#f66b76', '#ffda55', '#65eacb', '#aa94ff', '#ffad73'].map((color, index) => ({
      x: Math.random(),
      y: (index + 1) / 8,
      direction: index % 2 ? 1 : -1,
      color,
    }))
    let food: { x: number, y: number }[] = []
    let frame = 0
    let last = performance.now()

    function feed(event: MouseEvent) {
      const bounds = tank.getBoundingClientRect()
      const x = event.detail ? (event.clientX - bounds.left) / bounds.width : 0.5
      const y = event.detail ? (event.clientY - bounds.top) / bounds.height : 0.3
      food.push({ x, y })
      food = food.slice(-12)
    }

    function draw(time: number) {
      const elapsed = Math.min((time - last) / 1000, 0.05)
      last = time
      const width = tank.clientWidth
      const height = tank.clientHeight
      if (tank.width !== width * 2 || tank.height !== height * 2) {
        tank.width = width * 2
        tank.height = height * 2
        context.setTransform(2, 0, 0, 2, 0, 0)
      }
      context.clearRect(0, 0, width, height)
      for (let index = 0; index < 30; index++) {
        context.beginPath()
        context.strokeStyle = '#ffffff65'
        context.arc((index * 83) % width, height - (time / 40 + index * 57) % height, 2 + index % 5, 0, Math.PI * 2)
        context.stroke()
      }
      for (const pellet of food) {
        pellet.y = Math.min(0.94, pellet.y + elapsed * 0.04)
        context.fillStyle = '#ffd878'
        context.fillRect(pellet.x * width - 4, pellet.y * height - 4, 8, 8)
      }
      fish.forEach((item, index) => {
        // 先追逐最早的饲料，吃完恢复巡游。按像素计算距离避免宽屏变速。
        const target = food[0]
        if (target) {
          const dx = (target.x - item.x) * width
          const dy = (target.y - item.y) * height
          const distance = Math.hypot(dx, dy)
          if (distance < 20) {
            food.shift()
          } else {
            item.direction = dx < 0 ? -1 : 1
            const step = elapsed * (130 + index * 12) / distance
            item.x += step * dx / width
            item.y += step * dy / height
          }
        } else {
          if (item.x < 0.09) {
            item.direction = 1
          } else if (item.x > 0.91) {
            item.direction = -1
          }
          item.x += item.direction * elapsed * (35 + index * 6) / width
          item.y += ((index + 1) / 8 - item.y) * elapsed
        }

        context.save()
        context.translate(item.x * width, item.y * height + Math.sin(time / 550 + index) * 5)
        context.scale(item.direction, 1)
        context.fillStyle = item.color
        context.fillRect(-27, -8, 10, 16)
        context.fillRect(-18, -5, 8, 10)
        context.fillRect(-12, -10, 28, 20)
        context.fillRect(16, -6, 5, 12)
        context.fillStyle = '#fffbe2'
        context.fillRect(-6, -10, 5, 20)
        context.fillStyle = '#10213c'
        context.fillRect(10, -5, 4, 4)
        context.restore()
      })
      frame = requestAnimationFrame(draw)
    }

    tank.addEventListener('click', feed)
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      tank.removeEventListener('click', feed)
    }
  }, [])

  return (
    <Exhibit>
      <canvas className={styles.tank} ref={canvas} role="button" tabIndex={0} aria-label="投喂鱼群"
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            event.currentTarget.click()
          }
        }}
      />
      <p>轻点水面投喂，看看谁先吃到。</p>
    </Exhibit>
  )
}
