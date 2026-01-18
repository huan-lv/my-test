<template>
    <button @click="toLogin">返回登录页</button>
</template>

<script setup lagn="ts">
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/store/index';
import {ElMessage} from 'element-plus'
import {onMounted} from 'vue'
const router=useRouter()
const authStore = useAuthStore();
const toLogin=()=>{
    router.push('/login')
}
onMounted(()=>{
    if (!authStore.token) {
        ElMessage.error('请先登录')
    }
})
</script>


<style scoped lang="scss">


</style>