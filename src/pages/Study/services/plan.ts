import { z } from 'zod'
export const muscles = ['胸', '背', '肩', '腿', '核心和有氧', '休息']
export const defaults = {
  起日: '2027-01-04',
  训练锚点: '2027-01-04',
  训练项: 0,
  主题: '自动',
  日间: '07:00',
  夜间: '19:00',
  提醒: '20:30',
  启用提醒: false,
  晚班训练: '22:00-22:45',
  早班训练: '19:30-21:00',
  晚班休息: '21:00-22:30',
  早班休息: '19:30-21:30',
  周六: '09:00-11:30,14:30-17:00',
  周日: '09:30-11:30',
  补课: '15:00-16:30',
  周末健身: '17:30-18:30',
}
const date = z.iso.date()
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)
const slots = z.string().refine((s) =>
  s.split(',').every((range) => {
    const [a, b] = range.split('-')
    return time.safeParse(a).success && time.safeParse(b).success && a < b
  }),
)
export const settings = z.object({
  起日: date,
  训练锚点: date,
  训练项: z.int().min(0).max(5),
  主题: z.enum(['自动', '系统', '浅色', '深色']),
  日间: time,
  夜间: time,
  提醒: time,
  启用提醒: z.boolean(),
  晚班训练: slots,
  早班训练: slots,
  晚班休息: slots,
  早班休息: slots,
  周六: slots,
  周日: slots,
  补课: slots,
  周末健身: slots,
})
const record = <T extends z.ZodType>(item: T) =>
  z.record(z.string().regex(/^[\w-]+$/), item)
const positive = z.number().nonnegative()
export const schema = z.object({
  version: z.literal(1),
  prefs: settings,
  done: record(date.nullable()),
  notes: record(z.string()),
  dates: record(date),
  mode: record(z.enum(['正常', '轻量', '暂停', '跳过'])),
  gym: z.record(
    date,
    z.object({ type: z.int().min(0).max(5), shift: z.boolean() }),
  ),
  trained: z.record(date, z.boolean()),
  weight: z.record(date, positive.nullable()),
  extra: record(
    z.object({ day: date, title: z.string(), minutes: positive }).nullable(),
  ),
  spent: z.record(date, positive),
  timer: z.object({ day: date, start: positive, elapsed: positive }).nullable(),
  backup: date,
})
export type Data = z.infer<typeof schema>
// 旧快照缺失的独立记录表沿用空表，未知版本交给严格校验拒绝。
export function migrate(value: unknown) {
  if (
    value &&
    typeof value === 'object' &&
    'version' in value &&
    value.version === 0
  ) {
    return schema.parse({ ...initial(), ...value, version: 1 })
  }
  return schema.parse(value)
}
export function initial(): Data {
  return schema.parse({
    version: 1,
    prefs: defaults,
    done: {},
    notes: {},
    dates: {},
    mode: {},
    gym: {},
    trained: {},
    weight: {},
    extra: {},
    spent: {},
    timer: null,
    backup: key(new Date()),
  })
}
export const pad = (n: number) => String(n).padStart(2, '0')
export function key(d: Date) {
  return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-')
}
export function local(day: string) {
  return new Date(day + 'T12:00:00')
}
export function add(day: string, n: number) {
  const d = local(day)
  d.setDate(d.getDate() + n)
  return key(d)
}
// 以本地正午计算日距，四舍五入消除夏令时差值。
export function diff(a: string, b: string) {
  return Math.round((+local(a) - +local(b)) / 86400000)
}
export const weekday = (d: string) => (local(d).getDay() + 6) % 7
export function dark(p: Data['prefs'], clock: string, system: boolean) {
  if (p.主题 === '系统') {
    return system
  }
  if (p.主题 !== '自动') {
    return p.主题 === '深色'
  }
  if (p.日间 < p.夜间) {
    return clock < p.日间 || clock >= p.夜间
  }
  return clock >= p.夜间 && clock < p.日间
}
export function training(data: Data, day: string) {
  if (data.gym[day]) {
    return data.gym[day].type
  }
  const anchor = Object.keys(data.gym)
    .filter((d) => d < day && data.gym[d].shift)
    .sort()
    .pop()
  let offset = data.prefs.训练项 + diff(day, data.prefs.训练锚点)
  if (anchor) {
    offset = diff(day, anchor) + data.gym[anchor].type
  }
  return ((offset % 6) + 6) % 6
}
function minute(t: string) {
  return Number(t.slice(0, 2)) * 60 + Number(t.slice(3))
}
function clock(n: number) {
  return pad(Math.floor(n / 60)) + ':' + pad(n % 60)
}
export function schedule(data: Data, day: string, makeup = false) {
  const p = data.prefs
  const w = weekday(day)
  const type = training(data, day)
  const late = [0, 1, 3].includes(w)
  const rest = type === 5
  let slots = late ? p.晚班训练 : p.早班训练
  if (rest) {
    slots = late ? p.晚班休息 : p.早班休息
  }
  if (w === 5) {
    slots = p.周六
  }
  if (w === 6) {
    slots = p.周日
  }
  if (w === 6 && makeup) {
    slots += ',' + p.补课
  }
  let gym = late ? '20:30-21:30' : '17:30-18:30'
  if (w >= 5) {
    gym = p.周末健身
  }
  if (rest) {
    gym = ''
  }
  let available = 0
  let end = 0
  const windows: string[] = []
  // 冲突时将整个学习段后移，超出当天的部分不排入。
  for (const range of slots.split(',').sort()) {
    const [a, b] = range.split('-').map(minute)
    let start = Math.max(end, a)
    if (gym) {
      const [begin, finish] = gym.split('-').map(minute)
      if (start < finish && start + b - a > begin) {
        start = finish
      }
    }
    end = Math.min(1439, start + b - a)
    if (end > start) {
      available += end - start
      windows.push(clock(start) + '–' + clock(end))
    }
  }
  return {
    type,
    gym,
    windows,
    available,
    work: w >= 5 ? '双休' : '08:40–11:30 · 13:00–' + (late ? '20:00' : '17:00'),
  }
}
export function elapsed(timer: Data['timer'], now: number) {
  if (!timer) {
    return 0
  }
  return timer.elapsed + (timer.start ? Math.max(0, now - timer.start) : 0)
}
