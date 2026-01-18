import axios from "axios";
import { ElMessage } from "element-plus";
import { useAuthStore } from "../store";
import { router } from "../router/index.ts";

//创建
const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 60000,
  //启用cookie
  withCredentials: true, // 关键配置项，确保在跨域请求中包含cookie
});
// console.log(import.meta.env.VITE_API_BASE_URL);
//拦截器
request.interceptors.request.use(
  (config) => {
    const authStore = useAuthStore();
    // console.log(authStore.token,'authStore.token');
    if (authStore.token) {
      config.headers.Authorization = `Bearer ${authStore.token}`;
    }
    return config;
  },
  (err) => {
    return Promise.reject(err);
  }
);

request.interceptors.response.use(
  (response) => {
    const { data } = response;
    if (data.code === 200) {
      ElMessage.success(data?.message);
    }
    return data;
  },
  (err) => {
    if (err.response?.status === 402) {
      const authStore = useAuthStore();
      ElMessage.error(err.response?.data?.message);
      setTimeout(() => {
        authStore.logout();
        router.push("/login");
      }, 1500);
    } else {
      ElMessage.error(err.response?.data?.message || "网络错误");
    }
    return Promise.reject(err);
  }
);

export default request;
