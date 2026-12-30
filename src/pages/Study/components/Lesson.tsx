import { useState } from 'react'
import { docs, type Lesson as Item } from '../services/course'

// 每日学习材料由真实课题、验收样例和追问组成，视频仅提供检索入口。
export default function Lesson({ item }: { item: Item }) {
  const [copied, setCopied] = useState(false)
  const prompt =
    '我在开发 Vue3 + Java 智能质量管理系统。请围绕' +
    item.title +
    '逐题追问，先让我回答“' +
    item.question +
    '”，再检查我的实现是否满足“' +
    item.test +
    '”。只给提示和边界反例，等我改完再点评。'
  return (
    <details>
      <summary>
        Day {item.index + 1} · {item.title}
      </summary>
      <p>
        目标与知识点 · {item.week} / {item.title}
      </p>
      <a
        href={
          'https://search.bilibili.com/all?keyword=' +
          encodeURIComponent(item.week + ' ' + item.title)
        }
        target="_blank"
        rel="noreferrer"
      >
        视频章节搜索
      </a>
      　
      <a href={'https://' + docs[item.stage]} target="_blank" rel="noreferrer">
        阶段文档
      </a>
      <p>独立练习 · {item.practice}。</p>
      <p>
        项目应用 · 在 QMS 分支完成「{item.title}」，保存修改前后的测试证据。
      </p>
      <p>验收 · {item.test}</p>
      <p>面试自测 · {item.question}？</p>
      {item.stage === 0 && (
        <a
          href="https://www.bilibili.com/video/BV1gb42177hm/"
          target="_blank"
          rel="noreferrer"
        >
          黑马 Java 基础
        </a>
      )}
      {item.stage === 1 && (
        <a
          href="https://www.bilibili.com/video/BV1Kr4y1i7ru/"
          target="_blank"
          rel="noreferrer"
        >
          黑马 MySQL
        </a>
      )}
      {item.week === 'MyBatis' && (
        <a
          href="https://mybatis.org/mybatis-3/zh_CN/"
          target="_blank"
          rel="noreferrer"
        >
          MyBatis 中文手册
        </a>
      )}
      <p>选修 · 交换输入边界或运行环境，解释「{item.test}」何时不成立。</p>
      <details>
        <summary>AI 辅导提示词</summary>
        <p>{prompt}</p>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(prompt)
              setCopied(true)
            } catch {
              window.prompt('手动复制', prompt)
            }
          }}
        >
          {copied ? '已复制' : '复制提示词'}
        </button>
      </details>
    </details>
  )
}
