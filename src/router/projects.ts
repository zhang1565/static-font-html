import { lazy } from 'react'

// 入口与路由共享配置，作品代码按需加载。
export const projects = [
  {
    path: '/lights',
    title: '今夜，万家灯火',
    description: '湖畔看烟花，写下心愿，放飞孔明灯。',
    icon: '🎆',
    color: '#ffddb3',
    Page: lazy(() => import('@/pages/Lights')),
  },
  {
    path: '/greeting',
    title: '专属新年祝福',
    description: '选择雪信或烟花，生成专属祝福链接。',
    icon: '💌',
    color: '#ffd4bf',
    Page: lazy(() => import('@/pages/Winter/components/Editor')),
  },
  {
    path: '/snow',
    title: '扫雪见祝福',
    description: '指尖扫开积雪，拆一封新年信。',
    icon: '❄️',
    color: '#cceaff',
    Page: lazy(() => import('@/pages/Winter')),
  },
  {
    path: '/work',
    title: '今天适合上班吗',
    description: '查查今天的上班指数。',
    icon: '📅',
    color: '#ffe2a9',
    Page: lazy(() => import('@/pages/Work')),
  },
  {
    path: '/useless',
    title: '毫无用处的网站',
    description: '按一下，让一件没用的事情发生。',
    icon: '🌀',
    color: '#e2d9ff',
    Page: lazy(() => import('@/pages/Useless')),
  },
  {
    path: '/buttons',
    title: '按钮博物馆',
    description: '十个展区，100 种按钮反馈。',
    icon: '🕹️',
    color: '#ffcfd3',
    Page: lazy(() => import('@/pages/Buttons')),
  },
  {
    path: '/incense',
    title: '赛博烧香',
    description: '求财、求姻缘，或求项目少点 Bug。',
    icon: '🏮',
    color: '#ffe1c9',
    Page: lazy(() => import('@/pages/Incense')),
  },
  {
    path: '/aquarium',
    title: '电子鱼缸',
    description: '看鱼群游动，轻点水面投喂。',
    icon: '🐠',
    color: '#c4f2ed',
    Page: lazy(() => import('@/pages/Aquarium')),
  },
]
