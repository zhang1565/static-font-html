// 将信封、雪晶和火漆绘在同一层，让擦除轨迹自然露出下方的贺卡。
export function drawEnvelope(ctx: CanvasRenderingContext2D) {
  ctx.globalCompositeOperation = 'source-over'
  const paper = ctx.createLinearGradient(0, 0, 0, 480)
  paper.addColorStop(0, '#eafbff')
  paper.addColorStop(1, '#a1bfe4')
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, 720, 480)
  ctx.shadowBlur = 25
  ctx.shadowColor = '#18345a99'
  ctx.fillStyle = '#e1f1ff'
  ctx.fill(new Path2D('M0 480 L360 194 L720 480Z'))
  ctx.fillStyle = paper
  ctx.fill(new Path2D('M0 0 L360 309 L720 0Z'))
  ctx.shadowBlur = 0
  ctx.strokeStyle = '#ffffffcc'
  ctx.lineWidth = 3
  ctx.strokeRect(15, 15, 690, 450)
  ctx.stroke(new Path2D('M0 0 L360 309 L720 0'))
  for (let i = 0; i < 3800; i++) {
    ctx.fillStyle = 'rgba(255,255,255,' + Math.random() * .85 + ')'
    ctx.beginPath()
    ctx.arc(Math.random() * 720, Math.random() * 480, Math.random() * 3, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.save()
  ctx.translate(360, 267)
  const wax = ctx.createLinearGradient(-45, -65, 45, 72)
  wax.addColorStop(0, '#ff7760')
  wax.addColorStop(.44, '#c72b37')
  wax.addColorStop(1, '#780c27')
  ctx.shadowColor = '#30163388'
  ctx.shadowOffsetY = 9
  ctx.shadowBlur = 14
  ctx.fillStyle = wax
  ctx.beginPath()
  for (let i = 0; i <= 240; i++) {
    const angle = i * Math.PI / 120
    const radius = 80 + 2 * Math.cos(angle * 17) + 3 * Math.sin(angle * 5)
    ctx.lineTo(radius * Math.cos(angle), radius * Math.sin(angle))
  }
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0
  ctx.strokeStyle = '#ffdc92'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(0, 0, 64, 0, Math.PI * 2)
  ctx.stroke()
  ctx.lineWidth = 5
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3)
    ctx.stroke(new Path2D('M0 0 V-47 M-12 -30 L0 -20 L12 -30'))
  }
  ctx.restore()
  ctx.textAlign = 'center'
  ctx.fillStyle = '#446789'
  ctx.font = 'bold 20px Georgia'
  ctx.fillText('N E W   Y E A R   ✦   P O S T', 360, 94)
}
