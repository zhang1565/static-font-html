import { drawEnvelope } from './envelope'
import { useEffect, useRef } from 'react'

// 用连续笔触擦除雪层，抽样透明像素统计真实面积，重复擦同一处不累加。
export default function Snow({ onReveal }: { onReveal: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const surface = canvas.current!
    const ctx = surface.getContext('2d', { willReadFrequently: true })!
    drawEnvelope(ctx)
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineCap = 'round'
    ctx.lineWidth = 108
    let x = 0
    let y = 0
    let pending = 0

    function check() {
      pending = 0
      const pixels = ctx.getImageData(0, 0, 720, 480).data
      let cleared = 0
      for (let i = 3; i < pixels.length; i += 4 * 97) {
        if (pixels[i] < 128) {
          cleared++
        }
      }
      if (cleared * 97 > 720 * 480 * 0.38) {
        onReveal()
      }
    }

    function brush(event: PointerEvent) {
      if (!event.isPrimary) {
        return
      }
      const rect = surface.getBoundingClientRect()
      const nextX = (event.clientX - rect.left) * 720 / rect.width
      const nextY = (event.clientY - rect.top) * 480 / rect.height
      if (event.type === 'pointerdown') {
        surface.setPointerCapture(event.pointerId)
        x = nextX
        y = nextY
      } else if (!surface.hasPointerCapture(event.pointerId)) {
        return
      }
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(nextX, nextY)
      ctx.stroke()
      x = nextX
      y = nextY
      if (!pending) {
        pending = requestAnimationFrame(check)
      }
    }

    surface.addEventListener('pointerdown', brush)
    surface.addEventListener('pointermove', brush)
    return () => {
      cancelAnimationFrame(pending)
      surface.removeEventListener('pointerdown', brush)
      surface.removeEventListener('pointermove', brush)
    }
  }, [onReveal])

  return <canvas ref={canvas} width="720" height="480" aria-label="滑动扫雪或点击下方直接拆信" />
}

