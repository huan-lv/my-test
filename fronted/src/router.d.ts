// 声明 ./router/index.js 模块的类型
declare module './router/index.js' {
  import { Router } from 'vue-router'; // 从 vue-router 引入 Router 类型
  export const router: Router; // 声明导出的 router 是 Router 类型
}