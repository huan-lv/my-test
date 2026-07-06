import request from "@/utils/request";

export const upload=(formData:FormData)=>{
    return request({
        url:'/upload/chunk',
        method:"POST",
        headers:{'Content-Type':'multipart/form-data'},
        data:formData
    })
}
export const merge=(data:{hash:string,fileName:string,totalChunks:number})=>{
    return request({
        url:"/upload/merge",
        method:"POST",
        data
    })
}