import { PerspectiveCamera, Vector3 } from 'three'
import { paintText } from './text'

// 将环湖楼群和灯笼投影到画布，复用上半幅画面生成动态湖面倒影。
export function createScene(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  const camera = new PerspectiveCamera(66, 1, .1, 500)
  const point = new Vector3()
  let width = 0
  let height = 0
  let horizon = 0
  let yaw = 0
  let tilt = .67
  let frame = 0
  let last = performance.now()
  let nextBurst = 0
  let nextLamp = 0
  let showUntil = 0
  let caption = ''
  const random = Math.random
  const colors = ['#ffc16e', '#ff647f', '#82eaff', '#ffefae', '#dc9aff']
  const stars = Array.from({ length: 450 }, () => [random(), random() * .61, random() * 1.6])
  const lamps: { angle: number, radius: number, y: number, wish: string }[] = []
  const sparks: { x: number, y: number, vx: number, vy: number, life: number, color: string }[] = []

  // 窗灯纹理提前绘制，避免每帧逐窗计算。
  const buildings = Array.from({ length: 440 }, (_, index) => {
    const texture = document.createElement('canvas')
    texture.width = 40
    texture.height = 120
    const brush = texture.getContext('2d')!
    brush.fillStyle = index < 220 ? '#182144' : '#090f28'
    brush.fillRect(0, 0, 40, 120)
    brush.fillStyle = '#ffffff0d'
    brush.fillRect(0, 0, 12, 120)
    const light = colors[index % colors.length]
    for (let y = 5; y < 120; y += 6) {
      for (let x = 3; x < 39; x += 6) {
        if (random() > .53) {
          brush.fillStyle = random() > .5 ? '#ffcb7f' : light
          brush.fillRect(x, y, 3, 3)
        }
      }
    }
    brush.fillStyle = light
    brush.fillRect(0, 0, 40, 2)
    brush.fillRect(0, 0, 1, 120)
    return { angle: index * Math.PI / 110, radius: index < 220 ? 120 : 88, size: 3 + random() ** 2 * (index < 220 ? 21 : 10), texture }
  })

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const scale = Math.min(devicePixelRatio, 1.6)
    canvas.width = width * scale
    canvas.height = height * scale
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }

  function project(angle: number, radius: number, y: number) {
    point.set(radius * Math.sin(angle), y, -radius * Math.cos(angle))
    point.project(camera)
    return { x: (point.x + 1) * width / 2, y: horizon - point.y * height / 2, visible: point.z < 1 && Math.abs(point.x) < 1.3 }
  }

  function burst(x: number, y: number) {
    const color = colors[Math.floor(random() * colors.length)]
    const speed = Math.min(width, height) * (.34 + random() * .28)
    for (let i = 0; i < 120; i++) {
      const angle = random() * Math.PI * 2
      const velocity = Math.sqrt(random()) * speed
      sparks.push({ x, y, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity, life: 1 + random(), color })
    }
    if (sparks.length > 3200) {
      sparks.splice(0, 120)
    }
  }

  function release(wish: string) {
    lamps.push({ angle: -yaw, y: 0, radius: 14, wish })
  }

  function draw(now: number) {
    const dt = Math.min((now - last) / 1000, .05)
    last = now
    horizon = height * tilt
    camera.rotation.y = yaw
    camera.updateMatrixWorld()
    const sky = ctx.createLinearGradient(0, 0, 0, horizon)
    sky.addColorStop(0, '#03081e')
    sky.addColorStop(.55, '#252056')
    sky.addColorStop(.82, '#8e4669')
    sky.addColorStop(1, '#ff9859')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, width, height)
    for (const [x, y, size] of stars) {
      ctx.fillStyle = 'rgba(255,245,220,' + (.6 + .39 * Math.sin(now / 600 + x * 170)) + ')'
      ctx.fillRect((x + yaw % 1 + 1) % 1 * width, y * height, size, size)
    }
    if (now > nextBurst) {
      burst(width * (.1 + random() * .8), height * (.15 + random() * .3))
      nextBurst = now + (now < showUntil ? 180 : 1050)
    }
    ctx.globalCompositeOperation = 'lighter'
    for (let i = sparks.length - 1; i >= 0; i--) {
      const spark = sparks[i]
      spark.life -= dt
      if (spark.life <= 0) {
        sparks.splice(i, 1)
        continue
      }
      spark.x += spark.vx * dt
      spark.y += spark.vy * dt
      spark.vx *= Math.exp(-1.7 * dt)
      spark.vy += (62 - spark.vy * 1.7) * dt
      ctx.globalAlpha = Math.min(1, spark.life)
      ctx.strokeStyle = spark.color
      ctx.beginPath()
      ctx.moveTo(spark.x, spark.y)
      ctx.lineTo(spark.x - spark.vx * .09, spark.y - spark.vy * .09)
      ctx.stroke()
      ctx.fillStyle = '#ffdf94'
      ctx.fillRect(spark.x, spark.y, 1.8, 1.8)
    }
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
    for (const building of buildings) {
      const pos = project(building.angle, building.radius, building.size)
      if (pos.visible) {
        const w = height * .029 + 1
        ctx.drawImage(building.texture, pos.x - w / 2, pos.y, w, horizon - pos.y + 1)
      }
    }
    if (now > nextLamp) {
      lamps.push({ angle: -yaw + (random() - .5) * camera.aspect, radius: 30 + random() * 25, y: 0, wish: '' })
      nextLamp = now + (now < showUntil ? 240 : 1600)
    }
    for (let i = lamps.length - 1; i >= 0; i--) {
      const lamp = lamps[i]
      lamp.y += dt * 1.65
      lamp.angle += Math.cos(now / 1600 + lamp.radius) * dt * .012
      const pos = project(lamp.angle, lamp.radius, lamp.y)
      if (lamp.y > lamp.radius) {
        lamps.splice(i, 1)
        continue
      }
      if (!pos.visible) {
        continue
      }
      const size = height / lamp.radius * .72
      const x = pos.x
      const y = pos.y - size
      ctx.globalAlpha = Math.max(0, Math.min(1, (y / height - .12) * 10))
      ctx.shadowColor = '#ff7221'
      ctx.shadowBlur = 16
      const fire = ctx.createLinearGradient(x, y - size, x, y)
      fire.addColorStop(0, '#ff4521')
      fire.addColorStop(1, '#fff19a')
      ctx.fillStyle = fire
      ctx.beginPath()
      if (ctx.roundRect) {
        ctx.roundRect(x - size * .38, y - size, size * .76, size, size * .2)
      } else {
        ctx.rect(x - size * .38, y - size, size * .76, size)
      }
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.fillStyle = '#81301e'
      ctx.fillRect(x - size * .26, y - 1, size * .52, 2)
      if (lamp.wish) {
        ctx.font = 'bold 17px serif'
        ctx.textAlign = 'center'
        ctx.fillStyle = '#fff4bd'
        ctx.fillText(lamp.wish, x, y - size - 12, width * .88)
      }
      ctx.globalAlpha = 1
    }
    // 从水线向下逐条镜像，远处波纹更细，近处偏移更大。
    const ratio = canvas.width / width
    for (let y = 0; y < height - horizon; y += 2) {
      const shift = Math.sin(y * .82 + now / 380) * (2 + y * .055)
      ctx.drawImage(canvas, 0, (horizon - y - 2) * ratio, canvas.width, 2 * ratio, shift - 18, horizon + y, width + 36, 2.5)
    }
    ctx.fillStyle = '#050d29a6'
    ctx.fillRect(0, horizon, width, height - horizon)
    paintText(ctx, caption, width, height, now)
    frame = requestAnimationFrame(draw)
  }

  resize()
  for (let i = 0; i < 15; i++) {
    lamps.push({ angle: (random() - .5) * camera.aspect, y: random() * 21, radius: 35, wish: '' })
  }
  window.addEventListener('resize', resize)
  frame = requestAnimationFrame(draw)
  return {
    burst, release,
    rotate(dx: number, dy: number) {
      yaw -= dx / height
      tilt = Math.max(.56, Math.min(.76, tilt + dy / height))
    },
    title(value: string) { caption = value },
    celebrate() { showUntil = performance.now() + 12000 },
    stop() {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    },
  }
}
