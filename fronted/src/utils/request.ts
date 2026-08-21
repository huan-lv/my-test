import axios, { type AxiosRequestConfig } from "axios";
import { ElMessage } from "element-plus";
import { useAuthStore } from "../store";
import { router } from "../router/index.ts";
const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 60000,
  withCredentials: true,
});

let isRefresh = false;
let awaitQueue: {
  resolve: (value: unknown) => void;
  reject: (reason?: any) => void;
  config: AxiosRequestConfig;
}[] = [];

// 请求拦截器
request.interceptors.request.use(
  async (config) => {
    const authStore = useAuthStore();
    // 跳过 refresh 请求
    if (config.url?.includes("/refresh/")) {
      return config;
    }
    // 如果有 token，直接添加
    if (authStore.token) {
      config.headers.Authorization = `Bearer ${authStore.token}`;
      return config;
    }
    // 没有 token 的情况
    return config;
  },
  (err) => {
    return Promise.reject(err);
  },
);

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    const res = response.data;
    const method = response.config.method?.toLowerCase();
    if (res.code === 200 && res?.type !== "refresh" && method !== "get") {
      ElMessage.success(res.message);
    }
    // 返回完整的 response 对象，保持一致性
    // console.log(res,'res')
    return res;
  },
  //对refresh的处理
  async (err) => {
    const originalRequest = err.config;
    const authStore = useAuthStore();
    if (!originalRequest) {
      ElMessage.error("网络错误，请检查后端服务是否启动");
      return Promise.reject(err);
    }
    // 跳过 refresh 请求的错误处理
    if (originalRequest.url?.includes("/refresh/") || originalRequest.url?.includes("/auth/login") || originalRequest.url?.includes("/auth/register")) {
      return Promise.reject(err.response?.data?.message || "请求失败");
    }
    // token 过期（401）
    //防止并发请求过多 只请求一次
    if (err.response?.status === 401 && !originalRequest._retry) {
      if (isRefresh) {
        // 正在刷新，加入队列
        return new Promise((resolve, reject) => {
          // 每次存储自己的config配置
          // console.log(originalRequest,'or')
          // 注意：这里是直接存储的对象，而不是深拷贝的副本，那么后续的修改会改变对象本身的值
          //这就是为什么这里打印出来config的token存在
          awaitQueue.push({ resolve, reject, config: originalRequest });
        });
      }
      originalRequest._retry = true;
      isRefresh = true;
      try {
        // 尝试刷新 token
        const res = await authStore.refresh();
        if (res && res.code === 200) {
          // 刷新成功，更新原请求的 token
          originalRequest.headers.Authorization = `Bearer ${authStore.token}`;
          // 处理队列中的请求
          awaitQueue.forEach(({ resolve, config }) => {
            // console.log(config,'config')
            config.headers!.Authorization = `Bearer ${authStore.token}`;
            resolve(request(config));
          });
          awaitQueue = [];
          isRefresh = false;
          // 重试原请求
          return request(originalRequest);
        } else {
          throw new Error(res?.message || "登录状态已失效，请重新登录",);
        }
      } catch (error) {
        // 刷新失败
        isRefresh = false;
        awaitQueue.forEach(({ reject }) => reject(error));
        awaitQueue = [];
        const message = typeof error === "string" ? error : error instanceof Error && error.message ? error.message : "登录状态已失效，请重新登录";
        ElMessage.error(message);
        await authStore.logout({ remote: false });
        if (router.currentRoute.value.path !== "/login") {
          await router.replace({ name: "Login" });
        }
        return Promise.reject(error);
      }
    }
    // 其他错误
    ElMessage.error(err.response?.data?.message || "网络错误");
    return Promise.reject(err);
  },
);

export default request;
