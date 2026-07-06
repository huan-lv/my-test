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
const AuthRouter = useAuthStore();
const RouterStore = useRouterStore();
//
RouterStore.addMenu(router, "refresh");
//
app.use(router);
app.use(ElementPlus);
const s = sessionStorage.getItem("token");
// 路由守卫
router.beforeEach((to, _from, next) => {
  // 1. 定义绝对公开路由（无论有无token都可访问）
  const publicRoutes = ["/login", "/register"];
  // console.log(to.path,'1');
  if (publicRoutes.includes(to.path)) {
    AuthRouter.logout();
    return next(); // 无条件放行
  }
  // 2. 处理根路径重定向
  if (to.path === "/") {
    console.log(1111);
    return next(s ? "/home" : "/login");
  }

  next();
});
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
