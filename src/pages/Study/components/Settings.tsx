import { useState } from 'react'
import { muscles, settings, type Data } from '../services/plan'
import { backup, download, merge } from '../services/backup'
import type { View } from '../services/course'

// 先验证草稿和备份，确认前不写入个人记录。
export default function Settings({ data, save, plan, today, go }: View) {
  const [incoming, setIncoming] = useState<Data>()
  const [policy, setPolicy] = useState('保留本机')
  const preview = incoming ? merge(data, incoming, policy) : null
  function exportData() {
    download(
      'study-' + today + '.json',
      JSON.stringify({ exported: new Date().toISOString(), data }),
      'application/json',
    )
    save({ backup: today })
  }
  function calendar() {
    const stamp =
      new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
    const start =
      data.prefs.起日.replaceAll('-', '') +
      'T' +
      data.prefs.提醒.replace(':', '') +
      '00'
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Study182//CN',
      'BEGIN:VEVENT',
      'UID:plan182@local',
      'DTSTAMP:' + stamp,
      'DTSTART:' + start,
      'RRULE:FREQ=DAILY;UNTIL=' + plan.end.replaceAll('-', '') + 'T235959',
      'SUMMARY:进阶计划 · 学习打卡',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:今日学习',
      'TRIGGER:PT0M',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
      '',
    ]
    download('study.ics', lines.join('\r\n'), 'text/calendar')
  }
  return (
    <>
      <section>
        <h2>我的计划</h2>
        <form
          key={JSON.stringify(data.prefs)}
          onSubmit={(event) => {
            event.preventDefault()
            const fields = Object.fromEntries(new FormData(event.currentTarget))
            const result = settings.safeParse({
              ...fields,
              训练项: Number(fields.训练项),
              启用提醒: !!fields.启用提醒,
            })
            if (!result.success) {
              alert(
                '请核对日期和时段，使用 HH:mm-HH:mm，多个时段以英文逗号分隔',
              )
              return
            }
            const prefs = result.data
            const moved = prefs.起日 !== data.prefs.起日
            if (
              moved &&
              !confirm('更改起日将重排课程，保留打卡和笔记。确认？')
            ) {
              return
            }
            save({ prefs, dates: moved ? {} : data.dates })
            go(moved ? prefs.起日 : today)
          }}
        >
          {Object.entries(data.prefs).map(([key, value]) => {
            let type = 'text'
            if (['起日', '训练锚点'].includes(key)) {
              type = 'date'
            }
            if (['日间', '夜间', '提醒'].includes(key)) {
              type = 'time'
            }
            if (key === '主题' || key === '训练项') {
              const list =
                key === '主题' ? ['自动', '系统', '浅色', '深色'] : muscles
              return (
                <label key={key}>
                  {key}
                  <select name={key} defaultValue={String(value)}>
                    {list.map((name, i) => (
                      <option value={key === '主题' ? name : i} key={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
              )
            }
            if (typeof value === 'boolean') {
              return (
                <label key={key}>
                  {key}
                  <input type="checkbox" defaultChecked={value} name={key} />
                </label>
              )
            }
            return (
              <label key={key}>
                {key}
                <input type={type} required name={key} defaultValue={value} />
              </label>
            )
          })}
          <button type="submit">保存设置</button>
        </form>
        <p>关闭网页后需依靠系统日历提醒。更改排期后请移除旧日程并重新导入。</p>
        <button onClick={calendar}>导出提醒 .ics</button>
      </section>
      <section>
        <h2>备份与恢复</h2>
        <p>
          仅存本机，无云同步。清理站点数据会丢失记录。换设备或覆盖前请先导出。
        </p>
        <button onClick={exportData}>导出 JSON 备份</button>
        <label>
          导入 JSON
          <input
            type="file"
            accept=".json"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) {
                return
              }
              setIncoming(undefined)
              try {
                setIncoming(backup.parse(JSON.parse(await file.text())).data)
              } catch {
                alert('文件损坏或版本不受支持，未修改本机数据')
              }
              e.target.value = ''
            }}
          />
        </label>
        {preview && (
          <>
            <p>
              新增 {preview.added} · 冲突 {preview.conflicts} · 导入起日{' '}
              {incoming?.prefs.起日}
            </p>
            <select value={policy} onChange={(e) => setPolicy(e.target.value)}>
              {['保留本机', '采用导入', '完全覆盖'].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
            <button
              onClick={() => {
                if (confirm(policy + '，确认恢复？')) {
                  save(preview.data)
                  setIncoming(undefined)
                }
              }}
            >
              确认导入
            </button>
          </>
        )}
      </section>
    </>
  )
}
