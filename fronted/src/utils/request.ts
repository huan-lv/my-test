import axios from "axios";
import { ElMessage } from "element-plus";
import { useAuthStore } from "../store";
import { router } from "../router/index.ts";

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 60000,
  withCredentials: true,
});

let isRefresh = false;
let awaitQueue: { resolve: (value: unknown) => void; reject: (reason?: any) => void; }[] = [];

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
    const res=response.data;
    // console.log(res,'response');
    if(res.code===200&&res?.type!=="refresh"){
      ElMessage.success(res.message);
    }
    // 返回完整的 response 对象，保持一致性
    return res;
  },
  async (err) => {
    // console.log(err,'err')
    const originalRequest = err.config;
    const authStore = useAuthStore();
    // 跳过 refresh 请求的错误处理
    if (originalRequest.url?.includes("/refresh/")) {
      return Promise.reject(err);
    }
    // token 过期（401）
    //防止并发请求过多 只请求一次
    if (err.response?.status === 402 && !originalRequest._retry) {
      if (isRefresh) {
        // 正在刷新，加入队列
        return new Promise((resolve, reject) => {
          awaitQueue.push({ resolve, reject });
        });
      }
      originalRequest._retry = true;
      isRefresh = true;
      try {
        // 尝试刷新 token
        const res = await authStore.refresh();
        if (res && res.code === 201) {
          // console.log(res,'res')
          // 刷新成功，更新原请求的 token
          originalRequest.headers.Authorization = `Bearer ${authStore.token}`;
          // 处理队列中的请求
          awaitQueue.forEach(({ resolve }) => {
            resolve(request(originalRequest));
          });
          awaitQueue = [];
          isRefresh = false;
          // 重试原请求
          return request(originalRequest);
        } else {
          ElMessage.error(res.message);
          throw new Error("Token refresh failed");
        }
      } catch (error) {
        // 刷新失败
        isRefresh = false;
        awaitQueue.forEach(({ reject }) => reject(error));
        awaitQueue = [];
        authStore.logout();
        router.push("/login");
        return Promise.reject(error);
      }
    }
    // 其他错误
    ElMessage.error(err.response?.data?.message || "网络错误");
    return Promise.reject(err);
  },
);

export default request;