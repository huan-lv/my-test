import { defineStore } from "pinia";
import { useAuthStore } from "@/store/index.ts";
import type { Router } from "vue-router";
// 修正路由类型定义（兼容嵌套子路由、组件类型）
interface RouterType {
  name: string; // 修正：TS中String是构造函数，小写string才是基础类型
  path: string;
  component: any; // 存储组件路径（非直接存储组件，便于持久化）
  redirect: string;
  meta: {
    roles: Array<string>;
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
          roles: ["view_home"],
          title: "主页",
          requiresAuth: true,
        },
      },
      {
        path: "asset",
        name: "assets",
        component: () => import("../views/asset/Asset.vue"),
        meta: {
          roles: ["view_assets"],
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
          roles: ["view_category"],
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
          roles: ["view_user"],
          title: "用户管理",
          requiresAuth: true,
        },
        // children: [],
        // 无子路由时省略children，TS不会报错（因为children是可选属性）
      },
      {
        path: "level",
        name: "levels",
        component: () => import("../views/user/UserLevel.vue"),
        meta: {
          roles: ["view_levels"],
          title: "会员等级",
          requiresAuth: true,
        },
      },
      {
        path: "system",
        name: "system",
        component: () => import("../views/System.vue"),
        meta: {
          roles: ["view_system"],
          title: "系统管理",
          requiresAuth: true,
        },
      },
    ] as RouterType[];
    const filtered: RouterType[] = [];
    //得到动态路由
    const getRouter: any = (
      dyRouter: RouterType[],
      permissions: Array<string>,
    ) => {
      for (const route of dyRouter) {
        const tempRoute = { ...route };
        if (tempRoute?.meta.roles) {
          const hasPermission = permissions.some((role) =>
            tempRoute?.meta.roles.includes(role),
          );
          if (!hasPermission) {
            continue;
          }
        }
        if (tempRoute.children) {
          tempRoute.children = getRouter(tempRoute.children, permissions);
        }
        filtered.push(tempRoute);
      }
      return filtered;
    };
    //动态添加路由
    function addMenu(router: Router, type: "init" | "refresh") {
      const authStore = useAuthStore();
      const { permissions } = authStore;
      if (type === "refresh") {
        // console.log("刷新");
      }
      //添加
      const filterRouter = getRouter(dyRouter, permissions);
      filterRouter.forEach((route:any) => {
        router.addRoute("main", route);
      });
    }
    return {
      addMenu,
      getRouter,
      dyRouter, // 暴露路由配置，供其他地方使用
    };
  },
  {
    persist: true, // 持久化存储（仅存储字符串/数组等可序列化数据，无组件函数，安全）
  },
);
