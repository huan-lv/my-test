import request from "../utils/request";
export interface AssetId {
  id: number;  // 改为资产ID
}
export interface  AssetUserId{
  userId:Number
}
export interface AssetData{
    name:string
    category:string
    status:Number
    description:string
    value:Number
    userId:Number
}
export const getAssetInfo = (id:AssetUserId) => {
  return request({
    url: `/asset/info/${id}`,
    method: "get",
  });
};
export const addAsset=(data:AssetData)=>{
  return request({
    url:`/asset/add`,
    method:'post',
    data
  })
}
export const deleteAsset=(id:AssetId)=>{
  return request({
    url:`/asset/delete/${id}`,
    method:"delete"
  })
}
export const editAsset=(id:AssetId,data:AssetData)=>{
  return request({
    url:`/asset/edit/${id}`,
    method:'put',
    data
  })
}
