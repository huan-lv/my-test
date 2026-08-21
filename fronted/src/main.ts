import { createApp } from "vue";
import App from "./App.vue";
// 引入全局主题样式
import "./css/theme.css";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
//
import { permissionDirective } from "./directives/permissions.ts";
//pinia数据持久化
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";
//
import { createI18n } from "vue-i18n";
//
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import { createPinia } from "pinia";
import { router } from "./router/index.ts";
import { useRouterStore } from "./store/router.ts";
import { useAuthStore } from "./store/index.ts";
import { getLang } from "./api/lang.ts";
const app = createApp(App);
// 注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}
const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);
app.use(pinia);
//
const authStore = useAuthStore();
const routerStore = useRouterStore();
//
routerStore.addMenu(router, "refresh");
// 路由守卫
router.beforeEach((to) => {
  // to代表用户想要跳转地址 这里把它记住然后登录完成后跳转到对应想要的地址
  // 未登录：送去登录页，并记住原目标地址
  // 1. 定义绝对公开路由（无论有无token都可访问）
  const publicRoutes = ["/login", "/register"];
  if (to.path === "/") return authStore.token ? "/home" : "/login";
  if (publicRoutes.includes(to.path)) {
    return true; // 无条件放行
  }
 // 当前项目中，除公开页外，其余页面都要求登录。
  // 即使 /asset 尚未被动态注册、暂时匹配为 NotFound，
  // 未登录用户也统一跳到登录页。
  if (!authStore.token) {
    return {
      path: "/login",
      query: {
        redirect: to.fullPath,
      },
    };
  }

  return true;
});
app.use(router);
app.use(ElementPlus);
//v-permissions全局注册
app.directive("permission", permissionDirective);
//i18n
const i18n = createI18n({
  legacy: false,
  locale: localStorage.getItem("lang") || "zh-CN",
});
app.use(i18n);
await getLang().then((res) => {
  i18n.global.setLocaleMessage(
    localStorage.getItem("lang") || "zh-CN",
    res.data,
  );
  i18n.global.locale.value = localStorage.getItem("lang") || "zh-CN";
  app.mount("#app"); //挂载应用
});
