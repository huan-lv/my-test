import { PERMISSION } from "@/constants/permissions";
import { defineStore } from "pinia";
import { useAuthStore } from "@/store/index.ts";
// import type { Router } from "vue-router";
import type { Router, RouteRecordRaw } from "vue-router";

// 修正路由类型定义（兼容嵌套子路由、组件类型）
interface RouterType {
  name: string; // 修正：TS中String是构造函数，小写string才是基础类型
  path: string;
  component: any; // 存储组件路径（非直接存储组件，便于持久化）
  redirect?: string;
  meta: {
    permissions: string[];
    title: string; // 修正：补充标题默认值，避免空字符串
    requiresAuth?: boolean;
  };
  children?: RouterType[]; // 修正：children是数组，且可选（非必传）
}

export const useRouterStore = defineStore(
  "RouterStore",
  () => {
    // 初始化动态路由配置
    const dyRouter: RouterType[] = [
      {
        path: "home",
        name: "home",
        component: () => import("../views/Home.vue"),
        meta: {
          permissions: [PERMISSION.DASHBOARD_READ],
          title: "主页",
          requiresAuth: true,
        },
      },
      {
        path: "asset",
        name: "assets",
        component: () => import("../views/asset/Asset.vue"),
        meta: {
          permissions: [PERMISSION.ASSET_READ],
          title: "资产列表",
          requiresAuth: true,
        },
      },
      {
        path: "upload",
        name: "upload",
        component: () => import("../views/asset/AssetLog.vue"),
        meta: {
          permissions: [PERMISSION.FILE_UPLOAD],
          title: "文件上传",
          requiresAuth: true,
        },
      },
      {
        path: "user",
        name: "user",
        component: () => import("../views/user/User.vue"),
        meta: {
          permissions: [PERMISSION.USER_READ],
          title: "用户管理",
          requiresAuth: true,
        },
      },
      {
        path: "assistant",
        name: "aiAssistant",
        component: () => import("../views/System.vue"),
        meta: {
          permissions: [PERMISSION.AI_CHAT],
          title: "AI 助手",
          requiresAuth: true,
        },
      },
    ];
    const addedRouteNames = new Set<string>();
    //得到动态路由
    const getRouter = (
      routes: RouterType[],
      hasPermissions: string[],
    ): RouterType[] => {
      // 直接返回过滤后的路由
      return routes.reduce<RouterType[]>((result, route) => {
        const needPermissions = route.meta.permissions;
        //是否有这个权限
        const hasPermission = needPermissions.length === 0 || needPermissions.some((permission) => hasPermissions.includes(permission));
        //否
        if (!hasPermission) {
          return result;
        }
        //是则加入
        const nextRoute: RouterType = { ...route };
        //递归看children
        if (route.children) {
          nextRoute.children = getRouter(
            route.children,
            hasPermissions,
          );
        }

        result.push(nextRoute);
        return result;
      }, []);
    };
    //动态添加路由
    function addMenu(router: Router, _type: "init" | "refresh") {
      const authStore = useAuthStore();
      //重置
      addedRouteNames.forEach((name) => {
        if (router.hasRoute(name)) {
          router.removeRoute(name);
        }
      });
      addedRouteNames.clear();

      const filteredRoutes = getRouter(
        dyRouter,
        authStore.permissions,
      );

      filteredRoutes.forEach((route) => {
        if (!router.hasRoute(route.name)) {
          router.addRoute("main", route as RouteRecordRaw);
          addedRouteNames.add(route.name);
        }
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
