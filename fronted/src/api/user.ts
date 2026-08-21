import request from "../utils/request";
export interface UserId {
  id: number;
}
export interface UserData{
    username:string,
    password?:string,
    status:number,
    role_id:number
}
export const getAllUserInfo = (): Promise<any> => {
  return request({
    url: '/user/info',
    method: 'get'
  })
}
export const deleteUser = (id: UserId) => {
  return request({
    url:`/user/delete/${id}`,
    method:'delete'
  });
};
export const addUser=(data:UserData)=>{
  return request({
    url:`/user/add`,
    method:'post',
    data
  })
}
export const editUser=(id:UserId,data:UserData)=>{
  return request({
    url:`/user/edit/${id}`,
    method:'put',
    data
  })
}