import { useState } from 'react'
import Exhibit from '@/components/Exhibit'
import { rooms } from './effects'
import styles from './Buttons.module.scss'

// 按展区浏览，重复点击同一按钮时从头播放。
export default function Buttons() {
  const [index, setIndex] = useState(0)
  const room = rooms[index]

  function play(button: HTMLButtonElement, frame: Keyframe) {
    for (const animation of button.getAnimations()) {
      animation.cancel()
    }
    const repeat = room.title === '节奏'
    button.animate([{}, frame, {}], {
      duration: repeat ? 360 : 1000,
      iterations: repeat ? 3 : 1,
      easing: 'ease-in-out',
    })
  }

  return (
    <Exhibit>
      <label>选择展区　
        <select value={index} onChange={event => setIndex(Number(event.target.value))}>
          {rooms.map(({ title }, number) => (
            <option key={title} value={number}>{number + 1} / {rooms.length} · {title}</option>
          ))}
        </select>
      </label>
      <div className={styles.grid}>
        {room.effects.map(({ name, frame }) => (
          <button key={name} onClick={event => play(event.currentTarget, frame)}>{name}</button>
        ))}
      </div>
      <button onClick={() => setIndex((index + rooms.length - 1) % rooms.length)}>上一展区</button>
      <button onClick={() => setIndex((index + 1) % rooms.length)}>下一展区</button>
    </Exhibit>
  )
}
