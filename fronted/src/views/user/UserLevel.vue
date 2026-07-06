<template>
  <div
    class="virtual-scroll-container"
    ref="containerRefVirtual"
    @scroll="handleScrollVirtual"
  >
    <!-- 占位高度，模拟完整列表高度 -->
    <!-- <div class="phantom" :style="{ height: totalHeight + 'px' }"></div> -->
    <!-- 实际渲染的列表项 -->
    <div class="content" :style="{ transform: `translateY(${offsetY}px)` }">
      <div
        v-for="item in visibleList"
        :key="item.id"
        class="list-item"
        :style="{ height: itemHeight + 'px' }"
      >
        <span class="item-id">#{{ item.id }}</span>
        <span class="item-text">{{ item.text }}</span>
      </div>
    </div>
  </div>
  <hr style="height: 10px" />
  <div
    class="infinite-scroll-container"
    ref="containerRef"
    @scroll="handleScroll"
  >
    <!-- 已加载的列表 -->
    <div class="list">
      <div v-for="item in list" :key="item.id" class="list-item">
        <div class="item-card">
          <div class="item-header">
            <span class="item-id">#{{ item.id }}</span>
            <span class="item-page">第 {{ item.page }} 页</span>
          </div>
          <p class="item-text">{{ item.text }}</p>
        </div>
      </div>
    </div>

    <!-- 加载状态 -->
    <div class="loading-state" v-if="loading">
      <div class="spinner"></div>
      <span>加载中...</span>
    </div>

    <!-- 没有更多数据 -->
    <div class="no-more" v-if="!hasMore && list.length > 0">— 已经到底了 —</div>

    <!-- 空状态 -->
    <div class="empty" v-if="list.length === 0 && !loading">暂无数据</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
// ===== 配置 =====
const ITEM_HEIGHT = 60; // 每项固定高度
const BUFFER_SIZE = 5; // 上下缓冲数量
const TOTAL_COUNT = 10000; // 总数据量
// ===== 生成模拟数据 =====
const allData = Array.from({ length: TOTAL_COUNT }, (_, i) => ({
  id: i + 1,
  text: `这是第 ${i + 1} 条数据内容，虚拟滚动只渲染可视区域`,
}));
// ===== Refs =====
const containerRefVirtual = ref(null);
const scrollTop = ref(0);
const containerHeight = ref(0);
// ===== 计算属性 =====
const itemHeight = ITEM_HEIGHT;
// 可视区域能显示多少项
const visibleCount = computed(() => {
  return Math.ceil(containerHeight.value / itemHeight) + BUFFER_SIZE * 2;
});
// 当前起始索引
const startIndex = computed(() => {
  return Math.max(0, Math.floor(scrollTop.value / itemHeight) - BUFFER_SIZE);
});
// 当前结束索引
const endIndex = computed(() => {
  return Math.min(allData.length, startIndex.value + visibleCount.value);
});
// 可视列表数据
const visibleList = computed(() => {
  return allData.slice(startIndex.value, endIndex.value);
});
// 总高度（用于撑开滚动条）
const totalHeight = computed(() => {
  return allData.length * itemHeight;
});
// 偏移量（让内容对齐正确位置）
const offsetY = computed(() => {
  return startIndex.value * itemHeight;
});
// ===== 事件处理 =====
const handleScrollVirtual = () => {
  if (containerRefVirtual.value) {
    console.log(
      containerRefVirtual.value.scrollTop,
      "containerRef.value.scrollTop",
    );
    scrollTop.value = containerRefVirtual.value.scrollTop;
  }
};
// ===== 生命周期 =====
onMounted(() => {
  if (containerRefVirtual.value) {
    containerHeight.value = containerRefVirtual.value.clientHeight;
  }
});

//触底加载
/////////////
// ===== 配置 =====
const PAGE_SIZE = 20; // 每页条数
const THRESHOLD = 100; // 距离底部多少像素触发加载

// ===== 状态 =====
const list = ref([]);
const page = ref(1);
const loading = ref(false);
const hasMore = ref(true);
const containerRef = ref(null);

// ===== 模拟 API 请求 =====
const fetchData = async (currentPage) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // 模拟总共 100 条数据，分 5 页
      const totalItems = 100;
      const start = (currentPage - 1) * PAGE_SIZE;

      if (start >= totalItems) {
        resolve({ data: [], hasMore: false });
        return;
      }

      const data = Array.from(
        { length: Math.min(PAGE_SIZE, totalItems - start) },
        (_, i) => ({
          id: start + i + 1,
          page: currentPage,
          text: `这是第 ${currentPage} 页的第 ${i + 1} 条数据，触底加载会不断追加 DOM 节点`,
        }),
      );

      resolve({ data, hasMore: start + PAGE_SIZE < totalItems });
    }, 800); // 模拟网络延迟
  });
};

// ===== 加载数据 =====
const loadMore = async () => {
  if (loading.value || !hasMore.value) return;

  loading.value = true;

  try {
    const { data, hasMore: more } = await fetchData(page.value);
    list.value.push(...data);
    hasMore.value = more;
    page.value++;
  } catch (error) {
    console.error("加载失败:", error);
  } finally {
    loading.value = false;
  }
};

// ===== 滚动监听 =====
const handleScroll = () => {
  if (!containerRef.value) return;

  const { scrollTop, scrollHeight, clientHeight } = containerRef.value;
  // console.log(scrollTop,'scrollTop');
  console.log(scrollHeight, "scrollHeight");
  // console.log(clientHeight,'clientHeight')
  // 判断是否接近底部
  const isNearBottom = scrollTop + clientHeight >= scrollHeight - THRESHOLD;

  if (isNearBottom) {
    loadMore();
  }
};

// ===== 生命周期 =====
onMounted(() => {
  loadMore(); // 初始化加载第一页
});
</script>

<style scoped>
.virtual-scroll-container {
  position: relative;
  width: 100%;
  height: 300px;
  overflow-y: auto;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #fafafa;
}

.phantom {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  z-index: -1;
}

.content {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
}

.list-item {
  display: flex;
  align-items: center;
  padding: 0 20px;
  border-bottom: 1px solid #eee;
  box-sizing: border-box;
  background: white;
  transition: background 0.2s;
}

.list-item:hover {
  background: #f0f7ff;
}

.item-id {
  display: inline-block;
  width: 50px;
  color: #999;
  font-size: 12px;
  font-weight: bold;
}

.item-text {
  flex: 1;
  color: #333;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.infinite-scroll-container {
  width: 100%;
  height: 300px;
  overflow-y: auto;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #fafafa;
  padding: 10px;
  box-sizing: border-box;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.list-item {
  width: 100%;
}

.item-card {
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  border: 1px solid #f0f0f0;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.item-id {
  color: #1976d2;
  font-weight: bold;
  font-size: 14px;
}

.item-page {
  color: #999;
  font-size: 12px;
  background: #f0f0f0;
  padding: 2px 8px;
  border-radius: 4px;
}

.item-text {
  color: #555;
  font-size: 14px;
  line-height: 1.6;
  margin: 0;
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 20px;
  color: #999;
  font-size: 14px;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid #e0e0e0;
  border-top-color: #1976d2;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.no-more {
  text-align: center;
  padding: 20px;
  color: #bbb;
  font-size: 13px;
}

.empty {
  text-align: center;
  padding: 60px 20px;
  color: #999;
  font-size: 14px;
}
</style>
