<template>
  <!-- <div> -->
  <!-- 侧边栏 -->
  <el-aside width="200px" class="no-scroller">
    <div class="logo">
      <h2>资产管理系统</h2>
    </div>
    <!-- 替换 -->
    <el-menu :default-active="$route.path" router class="sidebar-menu" background-color="#304156" text-color="#bfcbd9"
      active-text-color="#409EFF">
      <el-menu-item v-if="can(PERMISSION.DASHBOARD_READ)" index="/home">
        <el-icon>
          <Odometer />
        </el-icon>
        <span>{{ $t("home.dashboard") }}</span>
      </el-menu-item>

      <el-sub-menu v-if="canAny([PERMISSION.ASSET_READ, PERMISSION.FILE_UPLOAD])" index="asset">
        <template #title>
          <el-icon>
            <Box />
          </el-icon>
          <span>{{ $t("system.asset") }}</span>
        </template>

        <el-menu-item v-if="can(PERMISSION.ASSET_READ)" index="/asset">
          {{ $t("asset.list") }}
        </el-menu-item>

        <el-menu-item v-if="can(PERMISSION.FILE_UPLOAD)" index="/upload">
          文件上传
        </el-menu-item>
      </el-sub-menu>

      <el-sub-menu v-if="can(PERMISSION.USER_READ)" index="user">
        <template #title>
          <el-icon>
            <User />
          </el-icon>
          <span>{{ $t("system.user") }}</span>
        </template>

        <el-menu-item index="/user">
          {{ $t("user.list") }}
        </el-menu-item>
      </el-sub-menu>

      <el-menu-item v-if="can(PERMISSION.AI_CHAT)" index="/assistant">
        <el-icon>
          <ChatDotRound />
        </el-icon>
        <span>AI 助手</span>
      </el-menu-item>
    </el-menu>
  </el-aside>
</template>

<script setup lang="ts">
import { useAuthStore } from "@/store";
import { PERMISSION } from "@/constants/permissions";

const authStore = useAuthStore();

const can = (permission: string) => authStore.permissions.includes(permission);
//这是对父级菜单的判断 只要有一个就应该展示该菜单
const canAny = (permissions: string[]) => permissions.some((permission) => authStore.permissions.includes(permission));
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
