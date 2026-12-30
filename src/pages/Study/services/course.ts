import { add, schedule, weekday, type Data } from './plan'
export const stages = [
  'Java 核心 · 检测统计',
  'MySQL · 十万订单',
  'Spring Boot · 检测与库存',
  'Redis · 认证授权',
  '并发 · 诊断与消息',
  '运维 · 部署恢复',
  'Vue3 · 质量看板',
  'Spring AI · 流式助手',
  'RAG · 标准问答',
  '综合 · 项目答辩',
]
export const docs = [
  'dev.java/learn/',
  'xiaolincoding.com/mysql/',
  'docs.spring.io/spring-boot/',
  'redis.io/docs/latest/',
  'javaguide.cn/',
  'docs.docker.com/get-started/',
  'cn.vuejs.org/',
  'docs.spring.io/spring-ai/reference/',
  'github.com/datawhalechina/all-in-rag',
  'javaguide.cn/',
]
export type Lesson = {
  id: string
  index: number
  stage: number
  week: string
  title: string
  test: string
  question: string
  practice: string
}
export async function loadCourse() {
  const modules = import.meta.glob<string[][]>('../data/*.json', {
    import: 'default',
  })
  const lessons: Lesson[] = []
  for (const stage of stages.keys()) {
    const weeks = await modules['../data/stage' + stage + '.json']()
    for (const [week, ...days] of weeks) {
      for (const day of days) {
        const [title, test, question, practice] = day.split('/')
        const index = lessons.length
        lessons.push({
          index,
          id: 'D' + (index + 1),
          stage,
          week,
          title,
          test,
          question,
          practice,
        })
      }
    }
  }
  return lessons
}
export type Task = {
  id: string
  title: string
  minutes: number
  optional?: boolean
}
export function build(data: Data, lessons: Lesson[]) {
  const days: Record<string, Task[]> = {}
  const dates: Record<string, string> = {}
  const groups: Record<string, Lesson[]> = {}
  for (const lesson of lessons) {
    const day = data.dates[lesson.id] ?? add(data.prefs.起日, lesson.index)
    dates[lesson.id] = day
    groups[day] ??= []
    groups[day].push(lesson)
  }
  for (const [day, list] of Object.entries(groups)) {
    const tasks: Task[] = []
    const slot = schedule(data, day)
    let budget = slot.available
    if (data.mode[day] === '轻量' || slot.type === 3) {
      budget = 30
    }
    for (const lesson of list) {
      const { id, title, week, test } = lesson
      const total = Math.max(
        30,
        Math.min(budget, [45, 45, 90, 45, 90, 300, 120][weekday(day)]),
      )
      const read = Math.ceil(total / 15) * 5
      const verify = read
      const parts = ['梳理 ' + week, '实作 ' + title, '验证 ' + test]
      if (slot.type === 3 || data.mode[day] === '轻量') {
        parts[0] = '复习 ' + week
        parts[1] = '短练 ' + title
      }
      const times = [read, total - read - verify, verify]
      parts.forEach((name, i) => {
        const code = id + '-' + i
        if (
          (data.mode[day] !== '跳过' && data.mode[day] !== '暂停') ||
          data.done[code]
        ) {
          // 部分完成的课程顺延时，已打卡的子项保留原排期。
          const original = data.dates[code]
          const task = { id: code, title: name, minutes: times[i] }
          if (original && original !== day && data.done[code]) {
            days[original] ??= []
            days[original].push(task)
          } else {
            tasks.push(task)
          }
        }
      })
    }
    days[day] = [...(days[day] ?? []), ...tasks]
  }
  for (const [id, item] of Object.entries(data.extra)) {
    if (item) {
      days[item.day] ??= []
      days[item.day].push({ ...item, id })
    }
  }
  // 先计入必修与复习，再用本周的空闲窗口安排选修，腿日保留恢复时间。
  const weeks = new Map<string, string[]>()
  for (const day of Object.keys(days).sort()) {
    const monday = add(day, -weekday(day))
    const list = weeks.get(monday) ?? []
    list.push(day)
    weeks.set(monday, list)
  }
  for (const list of weeks.values()) {
    let remaining =
      720 -
      list.flatMap((day) => days[day]).reduce((sum, t) => sum + t.minutes, 0)
    for (const day of [...list].reverse()) {
      const item = groups[day]?.[0]
      if (!item) {
        continue
      }
      const slot = schedule(data, day, true)
      const code = item.id + '-extend'
      const spare =
        slot.available - days[day].reduce((sum, t) => sum + t.minutes, 0)
      const minutes = Math.min(remaining, spare, 90)
      if (
        data.done[code] ||
        (minutes >= 10 &&
          slot.type !== 3 &&
          (!data.mode[day] || data.mode[day] === '正常'))
      ) {
        days[day].push({
          id: code,
          title: '选修 · 反例验证 ' + item.title,
          minutes: Math.max(10, minutes),
          optional: true,
        })
        remaining -= minutes
      }
    }
  }
  return {
    days,
    dates,
    groups,
    end: Object.values(dates).sort().at(-1) ?? data.prefs.起日,
  }
}
export type Plan = ReturnType<typeof build>
export function shift(data: Data, plan: Plan, day: string, amount: number) {
  const dates = { ...data.dates, ...plan.dates }
  for (const [id, d] of Object.entries(plan.dates)) {
    if (d >= day && ![0, 1, 2].every((i) => data.done[id + '-' + i])) {
      dates[id] = add(d, amount)
      for (const i of [0, 1, 2]) {
        const code = id + '-' + i
        if (data.done[code]) {
          dates[code] = data.dates[code] ?? d
        }
      }
    }
  }
  return dates
}
export function progress(data: Data, tasks: Task[] = []) {
  return tasks.filter((t) => data.done[t.id]).length
}
export function studyDays(data: Data) {
  return [
    ...new Set([
      ...Object.values(data.done).filter((d): d is string => !!d),
      ...Object.keys(data.spent).filter((d) => data.spent[d] > 0),
    ]),
  ].sort()
}
export function streak(dates: string[], today: string) {
  let longest = 0
  let current = 0
  let last = ''
  for (const day of dates) {
    current = last && add(last, 1) === day ? current + 1 : 1
    longest = Math.max(current, longest)
    last = day
  }
  if (last < add(today, -1)) {
    current = 0
  }
  return { current, longest }
}
export type View = {
  data: Data
  plan: Plan
  lessons: Lesson[]
  day: string
  today: string
  save: (patch: Partial<Data>) => void
  go: (date: string) => void
}
