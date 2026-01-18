import request from '@/utils/request'

export const getLang=()=>{    
    return request({
        url:'/lang/getLang',
        method:'get',
        params:{
            lang:localStorage.getItem('lang')||'zh-CN'
        }
    })
}