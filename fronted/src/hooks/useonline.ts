import { ref, readonly } from "vue";
const onlinArr = ref<Array<any>>([]);
export const useOnline = () => {
  const updateOnline = (id:number,newVal: any) => {
    if(newVal.type==='user_online'){
        onlinArr.value.push({id,newVal});
    }else if(newVal.type==='user_offline'){
        onlinArr.value = onlinArr.value.filter((item) => item.id !== id);
    }
    // console.log(onlinArr.value,'onlinArr.value');
    
  };
  return {
    state: readonly(onlinArr),
    updateOnline
  };
};
