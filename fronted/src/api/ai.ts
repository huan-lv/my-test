
import request from "@/utils/request";
export interface aiData {
  message: string;
  conHistory?: Array<any>;
}

export const getAiStream = async (data: aiData): Promise<string> => {
  return request({
    url:'/api/chat',
    method:'post',
    data
  })
};
export const getAiHealth=async ()=>{
  return request({
    url:'/api/health',
    method:'get'
  })
}
