import { useEffect, useState } from 'react'
import confetti from 'canvas-confetti'
import '@fontsource/ma-shan-zheng/400.css'
import '@fontsource/zcool-xiaowei/400.css'
import type { Gift } from '../gift'
import Snow from './Snow'
import styles from '../Winter.module.scss'

// 手动拆信和扫雪成功共用同一场金色星雨。
export default function Letter({ gift }: { gift: Gift }) {
  const [open, setOpen] = useState(false)

  function reveal() {
    setOpen(true)
  }

  useEffect(() => {
    if (!open) {
      return
    }
    for (const x of [.15, .85]) {
      confetti({
        particleCount: 44,
        ticks: 62,
        origin: { x, y: .64 },
        angle: x < .5 ? 62 : 118,
        spread: 76,
        startVelocity: 52,
        gravity: .65,
        shapes: ['star', 'circle'],
        colors: ['#ffcc73', '#fffce5', '#85fff2', '#ff9988'],
        disableForReducedMotion: true,
      })
    }
    // 切换收信人或重新扫雪时清除全屏特效。
    return () => {
      confetti.reset()
    }
  }, [open])

  return (
    <>
      <h1 className={styles.recipient}>致 {gift.to}</h1>
      <p>{open ? '见字如晤，展信舒颜' : '一封新年雪信，等你亲启'}</p>
      <article className={open ? styles.unfold : undefined}>
        {open ? (
          <div className={styles.paper}>
            <strong aria-label="新年快乐">
              {Array.from('新年快乐').map(character => (
                <span key={character}>{character}</span>
              ))}
            </strong>
            <div className={styles.ornament} aria-hidden="true">✦</div>
            <p>{gift.message}</p>
            <footer>{gift.from}<i aria-hidden="true">福</i></footer>
          </div>
        ) : (
          <>
            <strong>新年快乐</strong>
            <Snow onReveal={reveal} />
          </>
        )}
      </article>
      {!open && <p className={styles.guide}>✧　滑动扫开积雪　✧</p>}
      <button onClick={open ? () => setOpen(false) : reveal}>{open ? '再扫一次' : '直接拆信'}</button>
    </>
  )
}
