<script setup lang="ts">
import { RouterView } from 'vue-router';
import { onMounted } from 'vue';
// import './css/theme.css'
// 引入主题切换函数
import  useTheme  from './utils/useTheme'
const {initTheme} = useTheme()

onMounted(() => {
  initTheme()
})
</script>

<template>
    <RouterView></RouterView>
</template>

<style>
html,
body,
#app {
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    
}
</style>
