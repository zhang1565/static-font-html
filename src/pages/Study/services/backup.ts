import { schema, type Data } from './plan'
import { z } from 'zod'
export const backup = z.object({ exported: z.iso.datetime(), data: schema })
// 不按数组位置合并。null 是显式删除，冲突时同样参与选择。
export function merge(local: Data, incoming: Data, policy: string) {
  const result = structuredClone(local)
  let added = 0
  let conflicts = 0
  for (const key of [
    'notes',
    'done',
    'extra',
    'spent',
    'weight',
    'trained',
    'dates',
    'gym',
    'mode',
    'prefs',
  ] as const) {
    const target: Record<string, unknown> = result[key]
    for (const [id, value] of Object.entries(incoming[key])) {
      if (!Object.hasOwn(target, id)) {
        added++
      } else if (JSON.stringify(target[id]) !== JSON.stringify(value)) {
        conflicts++
        if (policy === '保留本机') {
          continue
        }
      }
      target[id] = value
    }
  }
  if (JSON.stringify(local.timer) !== JSON.stringify(incoming.timer)) {
    conflicts++
  }
  if (policy === '采用导入') {
    result.timer = incoming.timer
  }
  return { added, conflicts, data: policy === '完全覆盖' ? incoming : result }
}
export function download(filename: string, content: string, type: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([content], { type }))
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10000)
}
