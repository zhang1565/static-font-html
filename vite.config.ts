import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // 相对路径允许将构建产物部署到任意托管子目录。
  base: './',
  plugins: [
    react(),
    {
      name: 'study-offline',
      apply: 'build',
      generateBundle(_, bundle) {
        // 只追踪公共入口和学习页的静态依赖，动态分支只包含课程。
        const assets = new Set([
          'index.html',
          'study.webmanifest',
          'study-180.png',
          'study-192.png',
          'study-512.png',
        ])
        function include(name: string) {
          if (assets.has(name)) {
            return
          }
          assets.add(name)
          const chunk = bundle[name]
          if (chunk?.type === 'chunk') {
            chunk.imports.forEach(include)
            chunk.viteMetadata?.importedCss.forEach(include)
            chunk.viteMetadata?.importedAssets.forEach(include)
          }
        }
        for (const item of Object.values(bundle)) {
          if (
            item.type === 'chunk' &&
            (item.isEntry || item.facadeModuleId?.includes('/pages/Study/'))
          ) {
            include(item.fileName)
          }
        }
        const source = `const files=${JSON.stringify([...assets])}
const prefix='study:'+self.registration.scope+'|'
const version=prefix+files.join('|')
const urls=files.map(file=>new URL(file,self.registration.scope).href)
self.oninstall=event=>event.waitUntil(caches.open(version).then(cache=>cache.addAll(urls)))
self.onactivate=event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(prefix)&&key!==version).map(key=>caches.delete(key)))))
self.onfetch=event=>{
  const url=event.request.url.split('#')[0]
  if(event.request.method!=='GET'){return}
  if(url===self.registration.scope||url===urls[0]){
    event.respondWith(fetch(event.request).catch(()=>caches.open(version).then(cache=>cache.match(urls[0]))))
  }else if(urls.includes(url)){
    event.respondWith(caches.open(version).then(cache=>cache.match(url)).then(response=>response||fetch(event.request)))
  }
}`
        this.emitFile({ type: 'asset', fileName: 'study-sw.js', source })
      },
    },
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
