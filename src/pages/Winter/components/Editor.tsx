import { useState } from 'react'
import { makeLink } from '../gift'
import styles from '../Winter.module.scss'

// 修改任一字段立即收起旧链接，避免把上一封祝福发给下一位朋友。
export default function Editor() {
  const [link, setLink] = useState('')
  const [notice, setNotice] = useState('')
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)

  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      setNotice('已复制，发给朋友吧')
    } catch {
      setNotice('请选中下方完整链接，手动复制')
    }
  }

  return (
    <div className={styles.sky}><main>
      <h1>制作新年祝福</h1>
      <form onChange={() => setLink('')} onSubmit={event => {
        event.preventDefault()
        const fields = new FormData(event.currentTarget)
        const value = (key: string) => String(fields.get(key)).trim()
        setNotice('')
        setLink(makeLink({ to: value('to'), message: value('message'), from: value('from') }, value('base'), value('scene')))
      }}>
        <input type="hidden" name="base" value={location.origin + location.pathname} />
        <label>祝福场景　
          <select name="scene">
            <option value="/snow">扫雪见祝福</option>
            <option value="/lights">今夜，万家灯火</option>
          </select>
        </label>
        <label>收信人<input name="to" placeholder="朋友的称呼" required pattern={'.*\\S.*'} maxLength={20} /></label>
        <label>新年祝福 · 最多 180 字
          <textarea name="message" rows={5} placeholder="新的一年，愿你……" required maxLength={180}
            onChange={event => event.target.setCustomValidity(event.target.value.trim() ? '' : '请写下祝福')} />
        </label>
        <label>署名<input name="from" placeholder="你的名字" required pattern={'.*\\S.*'} maxLength={20} /></label>
        {!link ? <button>生成专属链接</button> : (
          <div className={styles.result}>
            <a href={link} target="_blank" rel="noopener">预览祝福 ↗</a>
            <button type="button" onClick={copy}>复制链接</button>
            <small role="status">{notice}</small>
            <input aria-label="专属链接" value={link} readOnly onFocus={event => event.target.select()} />
            {local && <small>当前是本机地址。请部署后在公网域名下重新生成，再发给朋友。</small>}
            <button type="reset" onClick={() => setLink('')}>写下一封</button>
          </div>
        )}
        <small>祝福保存在链接中，任何拿到链接的人都能阅读，请勿填写隐私信息。</small>
      </form>
    </main></div>
  )
}
