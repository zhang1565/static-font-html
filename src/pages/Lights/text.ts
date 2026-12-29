// 在字样变化时采样一次字形，随后让光点从散落位置靠拢。
let previous = ''
let start = 0
let dots: number[][] = []

export function paintText(ctx: CanvasRenderingContext2D, text: string, width: number, height: number, now: number) {
  if (!text) {
    previous = ''
    return
  }
  if (text !== previous) {
    previous = text
    start = now
    const mask = document.createElement('canvas')
    mask.width = 440
    mask.height = 110
    const brush = mask.getContext('2d')!
    brush.font = 'bold 90px sans-serif'
    brush.textAlign = 'center'
    brush.fillText(text, 220, 89, 430)
    const pixels = brush.getImageData(0, 0, 440, 110).data
    dots = []
    for (let y = 0; y < 110; y += 3) {
      for (let x = 0; x < 440; x += 3) {
        if (pixels[(440 * y + x) * 4 + 3] > 90) {
          dots.push([x - 220, y - 55, Math.random() - .5, Math.random() - .5])
        }
      }
    }
  }
  const spread = Math.max(0, 1 - (now - start) / 570) ** 3
  // 矮屏给顶部倒计时留出空间。
  const scale = Math.min(width / 500, height / 250)
  const centerY = Math.max(height * .35, 64 + 55 * scale)
  ctx.fillStyle = '#fff5ac'
  for (const [x, y, dx, dy] of dots) {
    ctx.fillRect(width / 2 + x * scale + dx * width * spread, centerY + y * scale + dy * height * spread, 2.4 * scale, 2.4 * scale)
  }
}
