import Night from './components/Night'
import { useSearchParams } from 'react-router-dom'
import Letter from './components/Letter'
import { readGift } from './gift'
import styles from './Winter.module.scss'

// 公开收信页不提供导航或制作入口。
export default function Winter() {
  const [params] = useSearchParams()
  const token = params.get('gift')
  const gift = readGift(token)

  return (
    <div className={styles.sky}>
      <Night />
      <main>
        <div className={styles.star}>✦　✧　✦</div>
        {gift && (
          <Letter key={token} gift={gift} />
        )}
        {!gift && (
          <p>祝福链接不完整，请朋友重新发送完整链接。</p>
        )}
      </main>
    </div>
  )
}

