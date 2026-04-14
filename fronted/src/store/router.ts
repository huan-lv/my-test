import { defineStore } from "pinia";
import { computed } from "vue";
import type { Router } from "vue-router";
// 修正路由类型定义（兼容嵌套子路由、组件类型）
interface RouterType {
  name: string; // 修正：TS中String是构造函数，小写string才是基础类型
  path: string;
  component: any; // 存储组件路径（非直接存储组件，便于持久化）
  redirect: string;
  meta: {
    title: string; // 修正：补充标题默认值，避免空字符串
    requiresAuth?: boolean;
  };
  children?: RouterType[]; // 修正：children是数组，且可选（非必传）
}
export const useRouterStore = defineStore(
  "RouterStore",
  () => {
    // 初始化动态路由配置
    const dyRouter = [
      {
        path: "home",
        name: "home",
        component: () => import("../views/Home.vue"),
        meta: {
          title: "主页",
          requiresAuth: true,
        },
      },
      {
        path: "asset",
        name: "asset",
        component: () => import("../views/asset/Asset.vue"),
        meta: {
          title: "资产列表", // 补充标题
          requiresAuth: true,
        },
        // children: [],
      },
      {
        path: "category",
        name: "category",
        component: () => import("../views/asset/AssetLog.vue"),
        meta: {
          title: "资产分类",
          requiresAuth: true,
        },
        // 无子路由时可省略children
      },
      {
        path: "user",
        name: "user",
        component: () => import("../views/user/User.vue"),
        meta: {
          title: "用户管理",
          requiresAuth: true,
        },
        // children: [],
        // 无子路由时省略children，TS不会报错（因为children是可选属性）
      },
      {
        path: "level",
        name: "level",
        component: () => import("../views/user/UserLevel.vue"),
        meta: {
          title: "会员等级",
          requiresAuth: true,
        },
      },
      {
        path: "system",
        name: "system",
        component: () => import("../views/System.vue"),
        meta: {
          title: "系统管理",
          requiresAuth: true,
        },
      },
    ] as RouterType[];
    //动态添加路由
    function addMenu(router: Router, type: "init" | "refresh") {
      const userInfo = sessionStorage.getItem("userInfo") || "{}";
      const role = JSON.parse(userInfo)?.role;
      // console.log(role, "role");
      if (type === "refresh") {
      // console.log(role, "role");
        if (!role) return;
      }
      //权限鉴别
      const getP: any = computed(() => {
        if (role === 1) {
          return dyRouter.slice(0, 2);
        }
        if (role === 2) {
          return dyRouter.slice(0, 4);
        }
        if (role === 3) {
          return dyRouter;
        }
      });

      // console.log(getP.value, "getP");
      getP.value.forEach((item: any) => {
        // console.log(item,'item');
        router.addRoute("main", item);
      });
      // console.log(router.getRoutes(), "router.getRoutes()");
      
    }
    return {
      addMenu,
      dyRouter, // 暴露路由配置，供其他地方使用
    };
  },
  {
    persist: true, // 持久化存储（仅存储字符串/数组等可序列化数据，无组件函数，安全）
  }
);
