import { createWebHashHistory, createRouter } from "vue-router";
import type { RouteRecordRaw } from "vue-router";

// 路由数组：包含所有页面路由，按功能分类
const routes: RouteRecordRaw[] = [
  // 根路由（挂载 App.vue，仅做重定向）
  {
    path: "/",
    name: "main",
    component: () => import("../views/Main.vue"),
    redirect: "/login", // 根路径直接跳登录页
    children: [
      {
        path: "/websocket",
        name: "websocket",
        component: () => import("../views/Websocket.vue"),
      },
    ],
    meta: {
      title: "首页",
      requiresAuth: false, // 是否需要登录（false=无需登录）
    },
  },
  // 登录页（公开路由）
  {
    path: "/login",
    name: "Login",
    component: () => import("../views/Login.vue"),
    meta: {
      title: "登录",
      requiresAuth: false,
      keepAlive: false, // 是否缓存组件（登录页无需缓存）
    },
  },
  {
    path: "/register",
    name: "Register",
    component: () => import("@/views/Register.vue"),
    meta: {
      title: "注册",
      requiresAuth: false,
      keepAlive: false, // 是否缓存组件（登录页无需缓存）
    },
  },
  // 404 未找到路由（必须放在最后，匹配所有未定义路径）
  {
    //:pathMatch(.*)*
    path: "/:pathMatch(.*)*", // 正则匹配所有路径
    name: "NotFound",
    component: () => import("../views/NotFound.vue"),
    meta: { title: "页面未找到", requiresAuth: false },
  },
];

// 创建路由实例
export const router = createRouter({
  history: createWebHashHistory(), // hash 模式（路径带 #），若需 history 模式可改为 createWebHistory()
  routes,
  scrollBehavior: () => ({ top: 0 }), // 路由切换时滚动到顶部
});

// router/index.ts 全局路由守卫

export default router;
