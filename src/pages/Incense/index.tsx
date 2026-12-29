import { useState } from 'react'
import Exhibit from '@/components/Exhibit'
import styles from './Incense.module.scss'

const wishes = [
  ['求财', '愿你余额常涨，购物车常空。'],
  ['求姻缘', '愿你发出的晚安，都有回音。'],
  ['求项目不出 Bug', '愿你一次通过测试，准时下班。'],
]

// 选择心愿后点香，切换心愿时收起上次的祝福。
export default function Incense() {
  const [choice, setChoice] = useState(0)
  const [count, setCount] = useState(0)

  return (
    <Exhibit>
      {wishes.map(([name], index) => (
        <button key={name} aria-pressed={choice === index} onClick={() => {
          setChoice(index)
          setCount(0)
        }}>{name}</button>
      ))}
      <div className={styles.altar} key={count} aria-hidden="true">
        {[-8, 0, 8].map(angle => (
          <i key={angle} style={{ rotate: angle + 'deg' }} data-lit={count > 0} />
        ))}
      </div>
      <button onClick={() => setCount(count + 1)}>{count ? '再上一炷香' : '点香祈愿'}</button>
      <output>{count ? wishes[choice][1] : '选一个心愿吧'}</output>
    </Exhibit>
  )
}
