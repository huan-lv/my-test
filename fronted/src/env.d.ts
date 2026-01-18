// src/env.d.ts
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  // 声明所有 .vue 文件导出的是 Vue 组件类型
  const component: DefineComponent<{}, {}, any>
  export default component
}