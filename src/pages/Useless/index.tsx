import { useState } from 'react'
import Exhibit from '@/components/Exhibit'
import styles from './Play.module.scss'

const events = [
  ['🥔', '一颗土豆路过了。', 'translateX(120%) rotate(360deg)'],
  ['🧻', '纸巾完成了一次后空翻。', 'rotateX(-360deg)'],
  ['🦆', '鸭子短暂地变扁了。', 'scale(1.4, .18)'],
  ['🧦', '又一只袜子失踪了。', 'scale(0)'],
  ['🍞', '面包弹出了面包机。', 'translateY(-65%) rotate(20deg)'],
  ['🪨', '石头努力挪动了一个像素。', 'translateX(1px)'],
]

// 随机跨过至少一个位置，连续点击不会重复同一事件。
export default function Useless() {
  const [index, setIndex] = useState(-1)
  function trigger() {
    const step = 1 + Math.floor(Math.random() * (events.length - 1))
    setIndex((index + step) % events.length)
  }

  return (
    <Exhibit>
      <div className={styles.stage}>
        <div key={index} aria-hidden="true" style={{ transform: events[index]?.[2] }}>
          {events[index]?.[0] ?? '📦'}
        </div>
      </div>
      <output>{events[index]?.[1] ?? '这里什么也没有发生。'}</output>
      <button onClick={trigger}>做点没用的事</button>
    </Exhibit>
  )
}
