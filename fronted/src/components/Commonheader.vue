<template>
    <div>
        <el-header class="header">
            <div class="header-left">
                <el-breadcrumb separator="">
                    <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
                    <el-breadcrumb-item>{{ currentRouteTitle ? '/ ' + currentRouteTitle : '' }}</el-breadcrumb-item>
                </el-breadcrumb>
            </div>
            <div class="header-right">
                <ThemeSwitcher />
                <el-dropdown>
                    <span class="user-info" style="border:none">
                        <el-avatar :size="32" :src="userInfo?.avatar" />
                        <span style="margin-left: 8px">{{ userInfo?.username }}</span>
                    </span>
                    <template #dropdown>
                        <el-dropdown-menu>
                            <el-dropdown-item>个人中心</el-dropdown-item>
                            <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
                        </el-dropdown-menu>
                    </template>
                </el-dropdown>
            </div>
        </el-header>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../store/index.ts'
import { ws } from '@/utils/myWebSocket.ts'
import ThemeSwitcher from './ThemeSwitcher.vue'
import {deRefresh} from "@/api/auth.ts"
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const userInfo = JSON.parse(sessionStorage.getItem("userInfo") || "{}");

const currentRouteTitle = computed(() => {
    return route.meta.title as string || ''
})

const handleLogout = () => {
    authStore.logout()
    deRefresh()
    ws.send({
        type: "logout",
        userId: userInfo?.userId,
    })
    ws.close();
    router.push('/login')
}
</script>

<style scoped lang="scss">
.header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--el-border-color);
    background-color: var(--card-bg);
    transition: background-color 0.3s ease, border-color 0.3s ease;
}

.header-left {
    display: flex;
    align-items: center;
}

.header-right {
    display: flex;
    align-items: center;
    gap: 12px;
}

.user-info {
    display: flex;
    align-items: center;
    cursor: pointer;
}
</style>