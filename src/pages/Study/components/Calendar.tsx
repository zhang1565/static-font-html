import { ChevronLeft, ChevronRight, CircleCheck } from 'lucide-react'
import { useState } from 'react'
import { add, diff, local, key, weekday, training } from '../services/plan'
import { progress, studyDays, streak, type View } from '../services/course'
import s from '../Study.module.scss'

// 月视图和周视图共享选中日，日格状态只按学习任务判断。
export default function Calendar({ data, plan, today, day, go }: View) {
  const [week, setWeek] = useState(false)
  const start = data.prefs.起日
  const month = day.slice(0, 7) + '-01'
  const first = week ? add(day, -weekday(day)) : month
  const end = local(month)
  end.setMonth(end.getMonth() + 1, 0)
  const dates = Array.from({ length: week ? 7 : end.getDate() }, (_, i) =>
    add(first, i),
  )
  const tasks = Object.values(plan.days).flat()
  const percent = Number(
    ((progress(data, tasks) * 100) / Math.max(1, tasks.length)).toFixed(1),
  )
  const labels = '一二三四五六日'.split('')
  const budget = Array.from({ length: 7 }, (_, i) => add(day, i - weekday(day)))
    .flatMap((d) => plan.days[d] ?? [])
    .reduce((sum, t) => sum + t.minutes, 0)
  function turn(offset: number) {
    const d = local(month)
    d.setMonth(d.getMonth() + offset)
    go(week ? add(day, 7 * offset) : key(d))
  }
  function state(date: string) {
    const list = plan.days[date] ?? []
    const n = progress(data, list)
    if (!list.length) {
      return '空'
    }
    if (n === list.length) {
      return '完成'
    }
    if (n) {
      return '部分'
    }
    return date < today ? '逾期' : '计划'
  }
  return (
    <div>
      <section>
        <div className={s.row} aria-label="学习进度">
          <b
            className={s.ring}
            style={{
              background:
                'conic-gradient(var(--green) ' + percent + '%,var(--line) 0)',
            }}
          >
            <i>{percent}%</i>
          </b>
          <div style={{ flex: 1 }}>
            <b>第 {Math.min(182, Math.max(0, diff(today, start) + 1))} 天</b> /
            共 182 天<progress aria-label="完成率" value={percent} max="100" />
          </div>
          <small>
            <CircleCheck size={16} /> 连续{' '}
            {streak(studyDays(data), today).current} 天
          </small>
        </div>
        <div className={s.heat} aria-label="计划学习热力图">
          {labels.map((_, i) => (
            <span key={i}>{labels[(weekday(start) + i) % 7]}</span>
          ))}
          {Array.from({ length: 182 }, (_, i) => {
            const date = add(start, i)
            return (
              <i
                title={date}
                key={date}
                data-state={state(date)}
                aria-current={date === day}
              />
            )
          })}
        </div>
      </section>
      <section>
        <div className={s.row}>
          <button aria-label="上一页" onClick={() => turn(-1)}>
            <ChevronLeft />
          </button>
          <h2>
            {local(day).getFullYear()}年{local(day).getMonth() + 1}月
          </h2>
          <button aria-label="下一页" onClick={() => turn(1)}>
            <ChevronRight />
          </button>
        </div>
        <div className={s.grid}>
          {labels.map((label) => (
            <span key={label}>{label}</span>
          ))}
          {dates.map((date, index) => (
            <button
              key={date}
              aria-label={
                date +
                ' ' +
                state(date) +
                (training(data, date) === 5 ? ' 休息' : '')
              }
              aria-pressed={date === day}
              style={{
                gridColumn: index === 0 ? weekday(first) + 1 : undefined,
              }}
              data-state={state(date)}
              data-rest={training(data, date) === 5}
              onClick={() => go(date)}
            >
              {Number(date.slice(-2))}
            </button>
          ))}
        </div>
        <div className={s.toolbar}>
          <button onClick={() => setWeek(!week)}>
            {week ? '月视图' : '周视图'}
          </button>
          <button onClick={() => go(today)}>今天</button>
          <button onClick={() => go(start)}>计划首日</button>
          <details>
            <summary>
              本周 {budget} 分{' '}
              {budget < 720 && day >= start && day <= plan.end
                ? '· 缺 ' + (720 - budget) + ' 分'
                : ''}
            </summary>
            <sub>绿 完成 · 橙 部分 · 红 逾期 · 灰 计划 · 下划线 休训</sub>
            <p>
              每周目标 720–840 分钟。空闲不足时可在任务管理里移至周末或顺延。
            </p>
          </details>
        </div>
      </section>
    </div>
  )
}
