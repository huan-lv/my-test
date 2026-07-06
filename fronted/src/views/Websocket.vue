<template>
  <div class="image-list">
    <div v-for="item in imageList" :key="item.id" class="image-item">
      <img v-lazy="item.src" :alt="item.alt" class="lazy-image" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";

const imageList = ref([
  { id: 1, src: "https://picsum.photos/400/300?random=1", alt: "图片1" },
  { id: 2, src: "https://picsum.photos/400/300?random=2", alt: "图片2" },
  { id: 3, src: "https://picsum.photos/400/300?random=3", alt: "图片3" },
  { id: 4, src: "https://picsum.photos/400/300?random=4", alt: "图片4" },
  { id: 5, src: "https://picsum.photos/400/300?random=5", alt: "图片5" },
  { id: 6, src: "https://picsum.photos/400/300?random=6", alt: "图片6" },
]);

// 自定义指令 v-lazy
const vLazy = {
  //el:HTMLElement,binding:DirectiveBinding
  mounted(el, binding) {
    // 设置占位图
    el.src =
      'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23ddd" width="400" height="300"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3E加载中...%3C/text%3E%3C/svg%3E';
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // 当元素进入可视区域
          if (entry.isIntersecting) {
            const img = entry.target;
            // 加载真实图片
            img.src = binding.value;
            // 图片加载成功后的处理
            img.onload = () => {
              img.classList.add("loaded");
            };
            // 加载失败的处理
            img.onerror = () => {
              img.src =
                'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23fdd" width="400" height="300"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3E加载失败%3C/text%3E%3C/svg%3E';
              img.classList.add("error");
            };
            // 加载后停止观察
            observer.unobserve(img);
          }
        });
      },
      {
        rootMargin: "100px", // 提前 50px 开始加载
        threshold: 0.1, // 元素 1% 可见时触发
      },
    );
    // 开始观察
    observer.observe(el);
    // 保存 observer 实例以便销毁
    el._lazyObserver = observer;
  },
  unmounted(el) {
    // 组件销毁时清理
    if (el._lazyObserver) {
      el._lazyObserver.unobserve(el);
      el._lazyObserver.disconnect();
      delete el._lazyObserver;
    }
  },
};
</script>

<style scoped>
.image-list {
  gap: 20px;
  padding: 20px;
  min-height: 200vh; /* 模拟长页面 */
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.image-item {
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.lazy-image {
  width: 100%;
  height: 400px;
  object-fit: cover;
  transition: opacity 0.3s ease;
  opacity: 0;
}

.lazy-image.loaded {
  opacity: 1;
}

.lazy-image.error {
  opacity: 1;
}
</style>
