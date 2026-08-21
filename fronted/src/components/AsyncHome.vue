<template>
  <div style="overflow-x:hidden ;overflow-y: auto;">
    <!-- 原仪表盘内容（未修改） -->
    <div class="dashboard-header">
      <h2>{{$t('home.dashboard')}}</h2>
      <p>{{$t('home.welcome',{name:userInfo?.username})}}</p>
    </div>
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background-color: #409EFF;">
              <el-icon>
                <Box />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ assetTotal }}</div>
              <div class="stat-label">资产总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background-color: #67C23A;">
              <el-icon>
                <Check />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ assetNormal }}</div>
              <div class="stat-label">正常资产</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background-color: #E6A23C;">
              <el-icon>
                <Tools />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ assetRepairing }}</div>
              <div class="stat-label">维修中</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background-color: #F56C6C;">
              <el-icon>
                <CloseBold />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ assetScraped }}</div>
              <div class="stat-label">已报废</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <AssetEcharts />
    <!-- 消息弹窗 -->
    <transition name="slide-fade">
      <div class="message-alert" v-show="!isShow">
        <el-alert :title="mymessage" :type="lineType" :closable="false" show-icon />
      </div>
    </transition>
  </div>

</template>
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '../store/index'
import { useAssetStore } from '../store/asset'
import { Box, Check, Tools, CloseBold } from '@element-plus/icons-vue'
//
import AssetEcharts from './AssetEcharts.vue'
// 引入WebSocket实例
import { ws } from '@/utils/myWebSocket.ts'
const authStore = useAuthStore()
const assetStore = useAssetStore()
const userInfo = computed(() => authStore.userInfo)
// console.log(userInfo.value,'userInfo');

const assetTotal = computed(() => assetStore.assetTotal)
const assetNormal = computed(() => assetStore.assetNormal)
const assetRepairing = computed(() => assetStore.assetRepairing)
const assetScraped = computed(() => assetStore.assetScraped)
//
const isShow = ref(true)
const mymessage = ref('')
const onMap = new Map()
const lineType = ref<'success' | 'warning'>('success')
//接收消息
const handleMessage = (messages: any) => {
  if (messages) {
    lineType.value = messages.type === 'userOnline' ? 'success' : 'warning'
    onMap.set(messages.userId, messages.msg)
    // console.log(onMap.get(messages.userId), 'onMap.get(messages.userId)');
    mymessage.value = onMap.get(messages.userId)
    // console.log(mymessage.value, 'mymessage.value');
    isShow.value = false
    setTimeout(() => {
      isShow.value = true
    }, 2000);
  }
}

onMounted(() => {
  ws.onMessageCallback = handleMessage;
  assetStore.getBannerAssetData()
})
</script>
<style scoped lang="scss">
:deep(.el-skeleton__item) {
  background-color: var(--el-fill-color-light);
}

.dashboard-header {
  margin-bottom: 24px;
}

.dashboard-header h2 {
  margin-bottom: 8px;
  color: var(--el-text-color-primary);
}

.dashboard-header p {
  color: var(--el-text-color-secondary);
}

.stats-cards {
  padding: 20px;
  margin-bottom: 24px;
}

.stat-card {
  border-radius: 8px;
  background-color: var(--card-bg);
  border-color: var(--el-border-color);
  transition: background-color 0.3s ease, border-color 0.3s ease;
}

.stat-content {
  display: flex;
  align-items: center;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  margin-right: 16px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: var(--el-text-color-primary);
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  color: var(--el-text-color-secondary);
  font-size: 14px;
}

.charts-section {
  margin-top: 24px;
}

.chart-placeholder {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--el-fill-color-light);
  border-radius: 4px;
  color: var(--el-text-color-secondary);
}

.message-alert {
  position: fixed;
  top: 20%;
  right: 30px;
  width: 380px;
  z-index: 999;
}

.slide-fade-enter-active {
  transition: all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.slide-fade-leave-active {
  transition: all 0.3s ease-out;
}

.slide-fade-enter-from {
  transform: translateX(100%);
  opacity: 0;
}

.slide-fade-leave-to {
  transform: translateX(100%);
  opacity: 0;
}
</style>