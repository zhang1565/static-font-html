# static-font-html

一个用 React 19、TypeScript 和 Vite 搭建的静态网页实验室，可部署到 uniCloud 前端网页托管。当前包含专属新年祝福、扫雪见祝福、今天适合上班吗、毫无用处的网站、按钮博物馆、赛博烧香和电子鱼缸七个入口，所有交互都在浏览器中完成，无需后端服务。

## 分享新年雪信

部署后从公网域名打开 `/#/greeting`，填写收信人、祝福和署名，生成链接后可预览或复制。点击「写下一封」可为另一位朋友重新填写。旧链接仍然有效。

打开 `/#/snow` 可体验扫雪。专属链接的 `#/snow?gift=...` 部分包含编码后的完整信件，请复制完整地址。链接未加密，无法单独撤回，不要填写隐私信息。

## 本地运行

本项目已在 Node.js 20.20.2 和 npm 10.8.2 下验证。在项目根目录执行以下命令。

```bash
npm ci
npm run dev
```

打开终端输出的本地地址。首页路径为 `/#/`，点击卡片进入作品页面。

| 命令 | 用途 |
| --- | --- |
| `npm ci` | 按 `package-lock.json` 安装依赖，首次运行或锁文件更新后执行 |
| `npm run dev` | 启动支持热更新的开发服务 |
| `npm run typecheck` | 单独检查 TypeScript 类型 |
| `npm run build` | 先检查类型，通过后将静态文件输出到 `dist/` |
| `npm run preview` | 在本地预览最近一次构建的产物 |

## 项目结构

```text
src/
├── main.tsx             # 应用入口和 HashRouter
├── App.tsx              # 路由渲染、加载提示和未知路径跳转
├── global.scss          # 全局基础样式
├── router/
│   └── projects.ts      # 首页和路由共用的作品配置
└── pages/
    ├── Home/            # 作品导航首页
    └── Aquarium/ 等     # 各作品独立目录
```

## 新增作品

以添加一个时钟页面为例。

1. 创建 `src/pages/Clock/index.tsx`，使用 `export default` 导出页面组件。
2. 将页面样式放在同目录的 `Clock.module.scss` 中。页面专用组件放在 `Clock/components/`，跨页面复用的组件放在 `src/components/`。
3. 在 [作品配置](src/router/projects.ts) 中向 `projects` 数组追加以下对象。每个作品使用唯一的 `path`，`@` 指向 `src/`。

```ts
{
  path: '/clock',
  title: '时钟',
  icon: '🕐',
  color: '#c4f2ed',
  description: '查看本地时间。',
  Page: lazy(() => import('@/pages/Clock')),
},
```

保存后，首页会按数组顺序显示新入口。访问 `/#/clock` 时才会加载时钟页面，无需单独修改首页或路由组件。

## 部署到 uniCloud

1. 执行 `npm run build`，确认构建成功。
2. 执行 `npm run preview`，在预览地址打开首页，刷新首页，确认页面可以正常显示。
3. 在 uniCloud 控制台进入目标服务空间的「前端网页托管」→「文件管理」，打开目标目录。
4. 上传 **`dist/` 内的全部内容**，保留目录结构。目标目录下应直接包含 `index.html` 和 `assets/`，无需上传源码或 `node_modules/`。
5. 打开托管地址，检查首页和作品链接。更新已有站点时，先上传新资源，再更新 `index.html`，避免新入口引用尚未上传的文件。

[Vite 配置](vite.config.ts) 使用相对资源路径 `base: './'`，支持部署到根目录或子目录。路由使用 HashRouter，分享链接时保留 `#`。例如部署到 `lab/` 目录后，首页的访问路径为 `/lab/#/`。

## 常见问题

- **预览仍是旧页面**：`npm run preview` 读取已有的 `dist/`，修改源码后需要重新构建。日常开发使用 `npm run dev`。
- **部署后页面空白**：检查浏览器网络面板中 JS 和 CSS 请求是否返回 404，确认线上 `index.html` 和 `assets/` 来自同一次构建。
- **哪些文件需要提交**：提交源码、配置和 `package-lock.json`。[.gitignore](.gitignore) 已忽略依赖目录、构建产物和本地环境配置。不要把密钥写入前端代码或打包进静态资源。
