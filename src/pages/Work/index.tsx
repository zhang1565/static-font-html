import { useState } from 'react'
import Exhibit from '@/components/Exhibit'

const reasons = ['键盘还没睡醒。', '工位上的绿萝建议你休息。', '咖啡申请了年假。', '今天的工作已经交给明天的你。']

// 复查只更新理由，结论始终保持不适合。
export default function Work() {
  const [checks, setChecks] = useState(0)
  return (
    <Exhibit>
      <p>{new Date().toLocaleDateString('zh-CN', { dateStyle: 'full' })}</p>
      <div style={{ fontSize: 'clamp(48px, 11vw, 96px)', fontWeight: 900 }}>不适合</div>
      <output>{reasons[checks % reasons.length]}</output>
      <button onClick={() => setChecks(checks + 1)}>再确认一次</button>
    </Exhibit>
  )
}
