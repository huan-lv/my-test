import request from "../utils/request";

export interface LoginData {
    username:string,
    password:string
}

export interface LoginResponse {
    code:Number
    message:string
    data:{
        token:string
        userInfo:any
        permissions:string[]
    }
}
export interface RegData {
    username:string,
    password:string,
}
// Promise<LoginResponse>匹配「异步请求的返回类型 因为request请求最后返回的一个promise对象
export const login=(data:LoginData):Promise<LoginResponse>=>{
    return request({
        url:'/auth/login',
        method:'post',
        data
    })
}
export const register=(data:RegData)=>{
    return request({
        url:'/auth/register',
        method:'post',
        data:{
            ...data,
            roleId:3,
            status:1
        }
    })
}
