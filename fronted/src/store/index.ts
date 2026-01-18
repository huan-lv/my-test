import { defineStore } from "pinia";
import { ref } from "vue";
import {
  login as loginApi,
  register as RegApi,
  type LoginData,
  type RegData
} from "../api/auth";
import {getAllUserInfo as getUserInfoApi} from '../api/user'
export const useAuthStore = defineStore("auth", () => {
  const token = ref(sessionStorage.getItem("token") || "");
  const userInfo = ref<any>();
  const permissions = ref<string[]>([]);//注册
  const register=async(RegData:RegData)=>{
    const res=await RegApi(RegData)
    console.log(res,'reg');
  }
  //登录
  const login = async (LoginData: LoginData) => {
    const res = await loginApi(LoginData);
    token.value = res.data.token;
    userInfo.value = res.data.userInfo;
    // console.log(userInfo.value,'userInfo.value');
    permissions.value = res.data.permissions;
    sessionStorage.setItem("token", token.value);
    return res;
  };
  //登出
  const logout = () => {
    token.value = "";
    userInfo.value = null;
    permissions.value = [];
    sessionStorage.removeItem("token");
    sessionStorage.removeItem('userInfo')
  };
  //得到用户信息
  const getUserInfo = async () => {
    const response = await getUserInfoApi();
    userInfo.value = response.data;
    permissions.value = response.data.permissions;
    return response;
  };
  return {
    token,
    userInfo,
    permissions,
    login,
    register,
    logout,
    getUserInfo,
  };
},{
  persist:true
});
