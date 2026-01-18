<template>
    <!-- <div> -->
    <!-- 侧边栏 -->
    <el-aside width="200px" class="no-scroller">
        <div class="logo">
            <h2>资产管理系统</h2>
        </div>
        <el-menu :default-active="$route.path" router class="sidebar-menu" background-color="#304156"
            text-color="#bfcbd9" active-text-color="#409EFF">
            <!-- 仪表盘 -->
            <el-menu-item index="/home">
                <el-icon>
                    <Odometer />
                </el-icon>
                <span>{{$t('home.dashboard')}}</span>
            </el-menu-item>
            <el-menu-item index="/asset" v-if="role === 3">
                <el-icon>
                    <Box />
                </el-icon>
                <span>{{$t('system.asset')}}</span></el-menu-item>
            <!-- 资产 -->
            <el-sub-menu index="1" v-if="role === 2 || role === 1">
                <template #title>
                    <el-icon>
                        <Box />
                    </el-icon>
                    <span>{{$t('system.asset')}}</span>
                </template>
                <el-menu-item index="/asset">{{$t('asset.list')}}</el-menu-item>
                <el-menu-item index="/category">{{$t('asset.category')}}</el-menu-item>
            </el-sub-menu>
            <!--用户管理  -->
            <el-sub-menu index="2" v-if="role === 1">
                <template #title>
                    <el-icon>
                        <User />
                    </el-icon>
                    <span>{{$t('system.user')}}</span>
                </template>
                <el-menu-item index="/user">{{$t('user.list')}}</el-menu-item>
                <el-menu-item index="/level">{{$t('user.level')}}</el-menu-item>
            </el-sub-menu>
            <el-menu-item index="/system" v-if="role === 1">
                <el-icon>
                    <Setting />
                </el-icon>
                <span>{{$t('system.title')}}</span>
            </el-menu-item>
        </el-menu>
    </el-aside>
</template>

<script setup>
// import { Odometer, Box } from '@element-plus/icons-vue'
import { computed } from 'vue';
import { useAuthStore } from '../store';
const authRouter = useAuthStore()
const role =JSON.parse(sessionStorage.getItem("userInfo") || "{}")?.role || 0;
</script>

<style scoped lan="scss">
.no-scroller {
    scrollbar-width: none;
    /* Firefox */
    -ms-overflow-style: none;
    /* IE and Edge */
}

.logo {
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    /* color: #000000; */
    /* background-color: #2b2f3a; */
}

.sidebar-menu {
    border: none;
    height: calc(90vh - 60px);
}
</style>