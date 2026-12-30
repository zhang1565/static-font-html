import { useState } from 'react'
import { Clock, Dumbbell, Play } from 'lucide-react'
import Markdown from 'react-markdown'
import {
  schedule,
  muscles,
  elapsed,
  add,
  weekday,
  diff,
} from '../services/plan'
import { progress, shift, type View } from '../services/course'
import Lesson from './Lesson'
import s from '../Study.module.scss'

// 任务以课程 ID 关联，改期时保留笔记、真实完成日期和计时记录。
export default function Day({ data, plan, day, today, save, go }: View) {
  const tasks = plan.days[day] ?? []
  const lessons = plan.groups[day] ?? []
  const noteId = lessons[0]?.id ?? day
  const [query, setQuery] = useState('')
  const slot = schedule(data, day, true)
  const [shiftGym, setShiftGym] = useState(false)
  const timer = data.timer
  const time = elapsed(timer, Date.now())
  const minutes = tasks.reduce((sum, t) => sum + t.minutes, 0)
  function adjust(action: string) {
    const mode = { ...data.mode }
    let dates = data.dates
    const extra = { ...data.extra }
    if (action === '顺延' || action === '移至周末') {
      const amount =
        action === '移至周末'
          ? (5 - weekday(day) + 7) % 7 || 7
          : Number(prompt('顺延天数', '1'))
      if (!Number.isInteger(amount) || amount < 1 || amount > 365) {
        return
      }
      dates = shift(data, plan, day, amount)
      for (const [id, item] of Object.entries(extra)) {
        if (item && item.day >= day && !data.done[id]) {
          extra[id] = { ...item, day: add(item.day, amount) }
        }
      }
    } else if (
      action === '暂停' ||
      action === '跳过' ||
      action === '轻量' ||
      action === '正常'
    ) {
      mode[day] = action
    }
    const changes = Object.keys(dates).filter(
      (id) => plan.dates[id] && dates[id] !== plan.dates[id],
    )
    const end = Object.values({ ...plan.dates, ...dates })
      .sort()
      .at(-1)
    const impact = changes.length
      ? '首课移至 ' + dates[changes[0]] + '，后续未完成课程同步顺延。'
      : '当日 ' +
        tasks.length +
        ' 项，轻量日优先复习，暂停或跳过隐藏未完成项，补学可恢复。'
    if (
      confirm(
        day +
          ' · ' +
          action +
          '，移动 ' +
          changes.length +
          ' 课，预计结束 ' +
          end +
          '。' +
          impact +
          '已导出的系统日历需重新导入。确认？',
      )
    ) {
      save({ dates, mode, extra })
    }
  }
  function custom(id: string) {
    const old = data.extra[id]
    const title = prompt('任务名称', old?.title)?.trim()
    if (!title) {
      return
    }
    const minutes = Number(prompt('预计分钟', String(old?.minutes ?? 20)))
    if (minutes > 0 && minutes <= 1440) {
      save({ extra: { ...data.extra, [id]: { day, title, minutes } } })
    }
  }
  function review() {
    const prefix = 'review-' + noteId + '-'
    const pending = Object.keys(data.extra).filter(
      (id) => id.startsWith(prefix) && data.extra[id] && !data.done[id],
    )
    const existing = pending
      .map((id) => diff(data.extra[id]!.day, today))
      .filter((n) => n > 0)
    const offsets = prompt(
      '从今天起第几天复习，逗号分隔',
      existing.join(',') || '1,3,7,14',
    )
    if (!offsets) {
      return
    }
    const extra = { ...data.extra }
    const requested = new Set(offsets.split(/[,，]/).map(Number))
    if ([...requested].some((n) => !Number.isInteger(n) || n < 1 || n > 365)) {
      alert('复习间隔请输入 1 至 365 的整数')
      return
    }
    for (const id of pending) {
      if (extra[id]!.day > today) {
        extra[id] = null
      }
    }
    for (const n of requested) {
      if (Number.isInteger(n) && n > 0 && n < 366) {
        const date = add(today, n)
        extra['review-' + noteId + '-' + date] = {
          title: '复习 ' + (lessons[0]?.title ?? day),
          day: date,
          minutes: 10,
        }
      }
    }
    save({ extra })
  }
  function stop() {
    if (timer) {
      save({
        spent: {
          ...data.spent,
          [timer.day]:
            (data.spent[timer.day] ?? 0) + elapsed(timer, Date.now()),
        },
        timer: null,
      })
    }
  }
  return (
    <section>
      <h2>
        {day === today ? '今日' : day.slice(5)}任务　
        <em>{progress(data, tasks)}</em>/{tasks.length}
      </h2>
      <div className={s.row}>
        <b>
          <Dumbbell /> {muscles[slot.type]}
          {slot.type === 5 ? '日' : '训练日'}
        </b>
        <small>
          <Clock size={15} /> {schedule(data, day).windows.join(' / ')}
        </small>
      </div>
      {!tasks.length && (
        <p>{data.mode[day] ?? '当天没有课程，可添加自定义任务'}</p>
      )}
      {tasks.map((t) => (
        <div key={t.id} className={s.task} data-done={!!data.done[t.id]}>
          <label>
            <input
              type="checkbox"
              checked={!!data.done[t.id]}
              onChange={() =>
                save({
                  done: {
                    ...data.done,
                    [t.id]: data.done[t.id] ? null : today,
                  },
                })
              }
            />
            {t.title}
          </label>
          <span>
            <Clock size={15} /> {t.minutes} min
          </span>
          {data.extra[t.id] && (
            <div>
              <button onClick={() => custom(t.id)}>改</button>
              <button
                onClick={() =>
                  save({
                    extra: { ...data.extra, [t.id]: null },
                    done: { ...data.done, [t.id]: null },
                  })
                }
              >
                删
              </button>
            </div>
          )}
        </div>
      ))}
      {minutes > slot.available && (
        <p>缺口 {minutes - slot.available} 分钟，请调整计划。</p>
      )}
      {timer && (
        <p>
          {timer.day} · {Math.floor(time / 60000)} 分{' '}
          {Math.floor(time / 1000) % 60} 秒{' '}
          <button onClick={stop}>结束并保存</button>
        </p>
      )}
      <button
        className={s.primary}
        onClick={() =>
          save({
            timer: {
              day: timer?.day ?? day,
              start: timer?.start ? 0 : Date.now(),
              elapsed: elapsed(timer, Date.now()),
            },
          })
        }
      >
        <Play /> {timer ? (timer.start ? '暂停计时' : '继续计时') : '开始计时'}
      </button>
      {lessons.map((item) => (
        <Lesson key={item.id} item={item} />
      ))}
      <details>
        <summary>任务管理与改期 · {minutes} 分钟</summary>
        <p>
          工作 {slot.work} · 训练 {slot.gym || '休息'} · 含补课{' '}
          {slot.windows.join(' / ')}
        </p>
        <button onClick={() => custom('custom-' + Date.now())}>添加任务</button>
        <button
          onClick={() => {
            const input = prompt(
              '实际学习分钟',
              String(Math.round((data.spent[day] ?? 0) / 60000)),
            )
            if (input && Number(input) >= 0 && Number(input) <= 1440) {
              save({ spent: { ...data.spent, [day]: Number(input) * 60000 } })
            }
          }}
        >
          修正用时 {Math.round((data.spent[day] ?? 0) / 60000)} 分
        </button>
        {['轻量', '暂停', '跳过', '正常', '移至周末', '顺延'].map((action) => (
          <button key={action} onClick={() => adjust(action)}>
            {action === '正常' ? '补学 / 恢复' : action}
          </button>
        ))}
      </details>
      <details>
        <summary>训练打卡与体重 {data.weight[day] ?? ''}</summary>
        <label>
          <input
            type="checkbox"
            checked={shiftGym}
            onChange={(e) => setShiftGym(e.target.checked)}
          />
          调整时顺延后续训练
        </label>
        <select
          aria-label="调整训练"
          value={slot.type}
          onChange={(e) =>
            save({
              gym: {
                ...data.gym,
                [day]: { type: Number(e.target.value), shift: shiftGym },
              },
            })
          }
        >
          {muscles.map((name, i) => (
            <option key={name} value={i}>
              {name}
            </option>
          ))}
        </select>
        {slot.type !== 5 && (
          <label>
            <input
              type="checkbox"
              checked={!!data.trained[day]}
              onChange={() =>
                save({
                  trained: { ...data.trained, [day]: !data.trained[day] },
                })
              }
            />
            训练完成 {slot.gym}
          </label>
        )}
        <label>
          体重 kg
          <input
            key={data.weight[day] ?? 'empty'}
            type="number"
            step=".1"
            min=".1"
            defaultValue={data.weight[day] ?? ''}
            onBlur={(e) => {
              const value = e.target.value
              if (!value || Number(value) > 0) {
                save({
                  weight: {
                    ...data.weight,
                    [day]: value ? Number(value) : null,
                  },
                })
              }
            }}
          />
        </label>
        {data.weight[day] != null && (
          <button
            onClick={() => save({ weight: { ...data.weight, [day]: null } })}
          >
            删除体重
          </button>
        )}
      </details>
      <details>
        <summary>学习笔记与复习</summary>
        <textarea
          aria-label="Markdown 笔记"
          placeholder="Markdown 笔记，自动保存"
          value={data.notes[noteId] ?? ''}
          onChange={(e) =>
            save({ notes: { ...data.notes, [noteId]: e.target.value } })
          }
        />
        <Markdown skipHtml disallowedElements={['img']}>
          {data.notes[noteId]}
        </Markdown>
        <button onClick={review}>标记待复习</button>
        <input
          aria-label="搜索历史"
          placeholder="搜索历史笔记"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {Object.entries(data.notes)
          .filter(([, value]) => value && value.includes(query))
          .map(([id, text]) => (
            <button key={id} onClick={() => go(plan.dates[id] ?? id)}>
              {plan.dates[id] ?? id} {text.slice(0, 30)}
            </button>
          ))}
      </details>
      <sub>
        {day >= data.prefs.起日 && day <= plan.end
          ? '第 ' + (diff(day, data.prefs.起日) + 1) + ' 日'
          : '计划外'}{' '}
        · 补打卡按实际操作日统计
      </sub>
    </section>
  )
}
