<template>
  <Suspense>
    <template #default>
      <AsyncHome></AsyncHome>
    </template>
    <template #fallback>
      <div class="skeleton-dashboard">
        <!-- 标题区域骨架 -->
        <div class="skeleton-header">
          <el-skeleton :rows="0" animated style="width: 100px; height: 28px;" />
          <el-skeleton :rows="0" animated style="width: 150px; height: 16px; margin-top: 8px;" />
        </div>
        <!-- 统计卡片区域骨架（正确使用variant:image） -->
        <el-row :gutter="20" class="skeleton-stats-cards">
          <el-col :span="6" v-for="i in 4" :key="i">
            <div class="skeleton-stat-card">
              <el-card>
                <div class="skeleton-stat-content">
                  <!-- 图标区域使用variant:image匹配图片占位 -->
                  <el-skeleton-item variant="image" animated
                    style="width: 60px; height: 48px; border-radius: 8px; margin-right: 16px;" />
                  <!-- 统计信息骨架 -->
                  <div class="skeleton-stat-info">
                    <el-skeleton animated style="width: 60px; height: 24px; margin-bottom: 4px;" :rows="0" />
                    <el-skeleton animated style="width: 80px; height: 14px;" :rows="0" />
                  </div>
                </div>
              </el-card>
            </div>
          </el-col>
        </el-row>

        <!-- 图表区域骨架（图表部分使用variant:image） -->
        <el-row :gutter="20" class="skeleton-charts-section">
          <el-col :span="12" v-for="i in 2" :key="i">
            <div class="skeleton-chart-card">
              <el-card>
                <template #header>
                  <el-skeleton animated style="width: 150px; height: 18px;" :rows="0" />
                </template>
                <div class="skeleton-chart-content">
                  <!-- 图表主体使用variant:image -->
                  <el-skeleton-item variant="image" animated
                    style="width: 100%; height: 300px; border-radius: 4px; background-color: #f8f9fa;" :rows="0" />
                </div>
              </el-card>
            </div>
          </el-col>
        </el-row>
      </div>
    </template>
  </Suspense>
</template>

<script setup lang="ts">
// 在导入时使用 defineAsyncComponent
import { defineAsyncComponent } from 'vue'
// console.log(1111);

//异步导入 确保suspense正确运行
const AsyncHome = defineAsyncComponent(() =>
  import('@/components/AsyncHome.vue')
)
// import { ref } from 'vue'

// const loading = ref(false)

// const onPending = () => {
//   console.log('开始加载异步组件')
//   loading.value = true
// }

// const onResolve = () => {
//   console.log('异步组件加载完成')
//   loading.value = false
// }
</script>
<style scoped lang="scss">
:deep(.el-skeleton__item) {
  background-color: rgb(248, 249, 250);
}

/* 原样式部分（未修改） */
.skeleton-dashboard {
  padding: 20px;

  .skeleton-header {
    margin-bottom: 24px;

    :deep(.el-skeleton) {
      display: block;
    }
  }

  .skeleton-stats-cards {
    margin-bottom: 20px;

    .skeleton-stat-card {
      :deep(.el-card) {
        height: 88px;
        display: flex;
        align-items: center;
      }

      .skeleton-stat-content {
        display: flex;
        align-items: center;
        width: 100%;

        :deep(.el-skeleton-item) {
          margin-right: 16px;
        }

        .skeleton-stat-info {
          flex: 1;

          :deep(.el-skeleton) {
            display: block;

          }
        }
      }
    }
  }

  :deep(.el-skeleton__item) {
    width: 100%;
  }

  .skeleton-charts-section {
    .skeleton-chart-card {
      :deep(.el-card__header) {
        border-bottom: 1px solid #ebeef5;
        padding: 18px 20px;

        .el-skeleton {
          display: inline-block;
        }
      }

      .skeleton-chart-content {
        padding: 20px;

        :deep(.el-skeleton-item) {
          display: block;
        }
      }
    }
  }
}

.dashboard-header {
  margin-bottom: 24px;
}

.dashboard-header h2 {
  margin-bottom: 8px;
  color: #303133;
}

.dashboard-header p {
  color: #909399;
}

.stats-cards {
  margin-bottom: 24px;
}

.stat-card {
  border-radius: 8px;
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
  color: #303133;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  color: #909399;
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
  background-color: #f8f9fa;
  border-radius: 4px;
  color: #909399;
}
</style>