import { defineStore } from "pinia";
import { ref } from "vue";
import {
  deRefresh,
  login as loginApi,
  refresh as refreshApi,
  register as registerApi,
  type LoginData,
  type LoginResponse,
  type RegData,
} from "../api/auth";

interface AuthUser {
  userId: number;
  username: string;
  role: number;
  avatar?: string;
}

interface LogoutOptions {
  remote?: boolean;
}
//读取session值
function readSessionJSON<T>(key: string, fallback: T): T {
  const raw = sessionStorage.getItem(key);

  if (!raw) {
    return fallback;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    // 存储值损坏时，不让应用因 JSON.parse 直接崩掉
    sessionStorage.removeItem(key);
    return fallback;
  }
}

export const useAuthStore = defineStore("auth", () => {
  const initialToken = sessionStorage.getItem("token") || "";

  const token = ref(initialToken);

  const userInfo = ref<AuthUser | null>(initialToken ? readSessionJSON<AuthUser | null>("userInfo", null) : null,);
  const permissions = ref<string[]>(initialToken ? readSessionJSON<string[]>("permissions", []) : []);
  // 防止 token 已不存在、但旧权限还残留，导致启动时误注册动态路由
  if (!initialToken) {
    sessionStorage.removeItem("userInfo");
    sessionStorage.removeItem("permissions");
  }

  // 登录、注册后的自动登录、刷新 Token 都统一走这里
  const saveAuthState = (data: LoginResponse["data"]) => {
    token.value = data.AccessToken;
    userInfo.value = data.userInfo as AuthUser;
    permissions.value = data.permissions ?? [];
    //存储在session中
    sessionStorage.setItem("token", token.value);
    sessionStorage.setItem("userInfo", JSON.stringify(userInfo.value),);
    sessionStorage.setItem("permissions", JSON.stringify(permissions.value),);
  };

  const clearLocalAuth = () => {
    token.value = "";
    userInfo.value = null;
    permissions.value = [];

    sessionStorage.removeItem("token");
    sessionStorage.removeItem("userInfo");
    sessionStorage.removeItem("permissions");
  };

  const register = (regData: RegData) => {
    return registerApi(regData);
  };

  const login = async (loginData: LoginData) => {
    const res = await loginApi(loginData);

    if (res.code === 200) {
      saveAuthState(res.data);
    }

    return res;
  };

  const refresh = async () => {
    const res = await refreshApi();

    if (res?.code === 200) {
      saveAuthState(res.data);
    }

    return res;
  };

  /**
   * remote=true：用户主动点退出，先请求后端销毁 Session，成功后才清本地。
   * remote=false：刷新 Token 已失败，后端会话已不可用，只清本地，避免再请求一次退出接口。
   */
  const logout = async ({ remote = true }: LogoutOptions = {}) => {
    if (remote) {
      await deRefresh();
    }
    clearLocalAuth();
  };

  return {
    token,
    userInfo,
    permissions,
    register,
    login,
    refresh,
    logout,
  };
});