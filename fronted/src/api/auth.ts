import request from "../utils/request";

export interface LoginData {
    username:string,
    password:string,
    isRemember:boolean
}

export interface LoginResponse {
    code:number
    message:string
    data:{
        AccessToken:string
        userInfo:any
        permissions:string[]
    }
}
export interface RegData {
    username:string,
    password:string,
}
export interface RegResponse {
  code: number;
  message: string;
  data: {
    id: number;
  };
}
// Promise<LoginResponse>匹配「异步请求的返回类型 因为request请求最后返回的一个promise对象
export const login=(data:LoginData):Promise<LoginResponse>=>{
    return request({
        url:'/auth/login',
        method:'post',
        data
    })
}
export const register=(data:RegData):Promise<RegResponse>=>{
    return request({
        url:'/auth/register',
        method:'post',
        data
    })
}
export const refresh=():Promise<LoginResponse>=>{
    return request({
        url:'/refresh/mm',
        method:'GET'
    })
}
export const deRefresh=()=>{
    return request({
        url:'/refresh/demm',
        method:"DELETE"
    })
}