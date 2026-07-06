import { defineStore } from "pinia";
import { ref } from "vue";
import {
  login as loginApi,
  register as RegApi,
  refresh as refreshApi,
  type LoginData,
  type RegData,
} from "../api/auth";
import { getAllUserInfo as getUserInfoApi } from "../api/user";

export const useAuthStore = defineStore(
  "auth",
  () => {
    const token = ref(sessionStorage.getItem("token") || "");
    const userInfo = ref<any>();
    const permissions = ref<string[]>([]); //注册
    const register = async (RegData: RegData) => {
      const res = await RegApi(RegData);
    };
    //登录
    const login = async (LoginData: LoginData) => {
      const res = await loginApi(LoginData);
      token.value = res.data.AccessToken;
      userInfo.value = res.data.userInfo;
      // console.log(userInfo.value,'userInfo.value');
      permissions.value = res.data.permissions;
      // console.log(permissions.value,'permissions.value');
      return res;
    };
    //登出
    const logout = async () => {
      token.value = "";
      userInfo.value = null;
      permissions.value = [];
      sessionStorage.removeItem("userInfo");
    };
    //得到用户信息
    const getUserInfo = async () => {
      const response = await getUserInfoApi();
      userInfo.value = response.data;
      permissions.value = response.data.permissions;
      return response;
    };
    const refresh = async () => {
      const res = await refreshApi();
      if (!res) return;
      userInfo.value = res.data.userInfo;
      permissions.value = res.data.permissions;
      token.value = res.data.AccessToken;
      return res;
    };
    return {
      token,
      userInfo,
      permissions,
      login,
      register,
      logout,
      getUserInfo,
      refresh,
    };
  },
  {
    persist: {
      key: "my-test-auth", // 自定义 key
      storage: localStorage,
    },
  },
);
