import { add, diff, weekday, training } from '../services/plan'
import {
  progress,
  stages,
  studyDays,
  streak,
  type View,
} from '../services/course'
import Lesson from './Lesson'

// 按阶段展开周目标，跳到实际排期而非原始序号。
export function Route({ data, plan, lessons, go }: View) {
  return (
    <section>
      <h2>学习路线 · 26 周</h2>
      {stages.map((stage, index) => {
        const items = lessons.filter((l) => l.stage === index)
        const complete = items.filter((item) =>
          [0, 1, 2].every((i) => data.done[item.id + '-' + i]),
        ).length
        return (
          <details key={stage}>
            <summary>
              {index + 1} · {stage}　{complete}/{items.length}
            </summary>
            {[...new Set(items.map((item) => item.week))].map((week) => (
              <details key={week}>
                <summary>
                  第{' '}
                  {Math.floor(
                    items.find((item) => item.week === week)!.index / 7,
                  ) + 1}{' '}
                  周 · {week}
                </summary>
                {items
                  .filter((item) => item.week === week)
                  .map((item) => (
                    <div key={item.id}>
                      <Lesson item={item} />
                      <button onClick={() => go(plan.dates[item.id])}>
                        {plan.dates[item.id]} · 去学习 →
                      </button>
                    </div>
                  ))}
              </details>
            ))}
          </details>
        )
      })}
    </section>
  )
}

// 仅连接实际称重记录，空日期不补零。
export function Reports({ data, plan, lessons, today }: View) {
  const days = studyDays(data)
  const weights = Object.keys(data.weight)
    .filter((d) => data.weight[d] != null)
    .sort()
    .map((d) => ({ day: d, value: Number(data.weight[d]) }))
  const values = weights.map((w) => w.value)
  const low = Math.min(...values)
  const high = Math.max(...values)
  const all = Object.values(plan.days).flat()
  const count = progress(data, all)
  const { longest, current } = streak(days, today)
  const monday = add(today, -weekday(today))
  const weekDays = Array.from({ length: 7 }, (_, i) => add(monday, i))
  const budget = weekDays
    .flatMap((d) => plan.days[d] ?? [])
    .reduce((a, b) => a + b.minutes, 0)
  return (
    <>
      <section>
        <h2>学习报告</h2>
        <p>
          累计 {days.length} 天 · 连续 {current} 天 · 最长 {longest} 天
        </p>
        <sub>
          按本地自然日，有完成任务或已保存时长即算学习。连续截至今天或昨天。
        </sub>
        <p>
          完成 {count}/{all.length} 项 ·{' '}
          {Math.round((100 * count) / Math.max(1, all.length))}%
        </p>
        <p>
          已经过 {Math.max(0, diff(today, data.prefs.起日) + 1)} 天 · 预计结束{' '}
          {plan.end}
        </p>
        {['累计', '本周', '本月'].map((label) => {
          function includes(day: string) {
            return (
              label === '累计' ||
              (label === '本周'
                ? weekDays.includes(day)
                : day.startsWith(today.slice(0, 7)))
            )
          }
          const ms = Object.entries(data.spent).reduce(
            (sum, [d, v]) => sum + (includes(d) ? v : 0),
            0,
          )
          return (
            <p key={label}>
              {label} ·{' '}
              {Object.values(data.done).filter((d) => d && includes(d)).length}{' '}
              项 · {(ms / 3600000).toFixed(2)} 小时
            </p>
          )
        })}
        <p>本周安排 {budget} 分钟 · 目标 720–840 分钟</p>
        <em>
          {count > 0 ? '🏅 迈出第一步' : '待解锁 · 首次打卡'}{' '}
          {longest >= 7 ? '🏆 连续七天' : ''}{' '}
          {count >= 100 ? '💯 百项达成' : ''}
        </em>
        {stages.map((name, i) => {
          const ids = lessons
            .filter((l) => l.stage === i)
            .flatMap((l) => [0, 1, 2].map((n) => l.id + '-' + n))
          return (
            <p key={name}>
              {name} · {ids.filter((id) => data.done[id]).length}/{ids.length}
              <progress
                aria-label={name}
                value={ids.filter((id) => data.done[id]).length}
                max={ids.length}
              />
            </p>
          )
        })}
      </section>
      <section>
        <h2>训练与体重</h2>
        <p>
          累计训练{' '}
          {
            Object.keys(data.trained).filter(
              (d) => data.trained[d] && training(data, d) !== 5,
            ).length
          }{' '}
          天
        </p>
        {!values.length && <p>还没有体重记录</p>}
        {values.length > 1 && (
          <>
            <p>较上次 {(values.at(-1)! - values.at(-2)!).toFixed(2)} kg</p>
            <svg viewBox="0 0 320 110" aria-label="体重趋势">
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                points={weights
                  .map((w) =>
                    [
                      10 +
                        (300 * diff(w.day, weights[0].day)) /
                          diff(weights.at(-1)!.day, weights[0].day),
                      95 - (80 * (w.value - low)) / (high - low || 1),
                    ].join(','),
                  )
                  .join(' ')}
              />
            </svg>
          </>
        )}
        {weights.map((w) => (
          <p key={w.day}>
            {w.day}　{w.value} kg
          </p>
        ))}
      </section>
    </>
  )
}
