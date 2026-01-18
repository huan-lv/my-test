<template>
  <el-container class="layout-container">
    <Commonasid></Commonasid>
    <!-- 主内容区 -->
    <el-container class="right">
      <Commonheader></Commonheader>
      <!-- 页面内容 -->
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>
<script setup lang="ts">
import Commonasid from '../components/Commonasid.vue'
import Commonheader from '../components/Commonheader.vue';
</script>
<style scoped lang="scss">
.layout-container {
  height: 100vh;
  
  :deep(.el-main) {
    background-color: var(--el-bg-color-page);
    transition: background-color 0.3s ease;
  }
}

.right {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
}

.main-content {
  background-color: var(--el-bg-color-page);
  padding: 20px;
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  transition: background-color 0.3s ease;
}
</style>