import request from "../utils/request";
export interface AssetId {
  id: number;  // 改为资产ID
}
export interface AssetData{
    name:string
    category:string
    status:string | number
    description:string
    value:string | number
}
export interface AssetListData {
  page:number,
  pageSize:number,
  keyword?:string
}
export const getAssetInfo = () => {
  return request({
    url: `/asset/info`,
    method: "get",
  });
};
export const getAssetList=(data:AssetListData)=>{
  return request({
    url:`/asset/list`,
    method:"get",
    params:data,
  })
}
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
