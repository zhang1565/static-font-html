export interface Gift {
  to: string
  message: string
  from: string
}

// 使用 URL 安全字符，避免聊天软件把加号或斜杠截断。编码不提供保密性。
export function makeLink(gift: Gift, base: string, scene: string) {
  const bytes = new TextEncoder().encode(JSON.stringify(gift))
  const token = btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
  const url = new URL(base)
  url.search = ''
  url.hash = scene + '?gift=' + token
  return url.href
}

export function readGift(token: string | null): Gift | null {
  // 从首页直接进入时提供一封体验信，损坏的链接不能误显示为体验信。
  if (token === null) {
    return { to: '远方的朋友', message: '愿新的一年，你有雪可赏，有人同行。\n好消息像雪花一样，纷纷落在你的窗前。', from: '404 LAB' }
  }
  if (!/^[\w-]{1,2000}$/.test(token)) {
    return null
  }
  try {
    const binary = atob(token.replaceAll('-', '+').replaceAll('_', '/'))
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0))
    const data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
    const valid = (value: unknown, limit: number) =>
      typeof value === 'string' && value.trim().length > 0 && value.length <= limit

    if (valid(data.to, 20) && valid(data.message, 180) && valid(data.from, 20)) {
      return data
    }
  } catch {
    return null
  }
  return null
}
