<template>
  <div class="theme-switcher">
    <el-dropdown trigger="click" @command="handleCommand">
      <div class="theme-button" :class="{ 'is-transitioning': isTransitioning }">
        <el-icon class="theme-icon">
          <Sunny v-if="themeMode === 'light'" />
          <Moon v-else />
        </el-icon>
        <span class="theme-text">{{ themeText }}</span>
        <el-icon class="arrow-icon">
          <ArrowDown />
        </el-icon>
      </div>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="light">
            <div class="menu-item">
              <el-icon><Sunny /></el-icon>
              <span>亮色模式</span>
            </div>
          </el-dropdown-item>
          <el-dropdown-item command="dark">
            <div class="menu-item">
              <el-icon><Moon /></el-icon>
              <span>暗黑模式</span>
            </div>
          </el-dropdown-item>
          <el-dropdown-item divided command="system">
            <div class="menu-item">
              <el-icon><Monitor /></el-icon>
              <span>跟随系统</span>
            </div>
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Sunny, Moon, ArrowDown, Monitor } from '@element-plus/icons-vue';
import useTheme from '@/utils/useTheme';

const { themeMode, isTransitioning,setTheme } = useTheme();

const themeText = computed(() => {
  return themeMode.value === 'light' ? '亮色模式' : '暗黑模式';
});

const handleCommand = (command: string) => {
  if (command === 'system') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(prefersDark ? 'dark' : 'light');
  } else {
    setTheme(command as 'light' | 'dark');
  }
};
</script>

<style scoped lang="scss">
.theme-switcher {
  display: inline-block;
}

.theme-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background-color: var(--card-bg);
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: var(--el-text-color-primary);

  &:hover {
    background-color: var(--card-hover-bg);
    border-color: var(--input-border-hover);
  }

  &.is-transitioning {
    opacity: 0.6;
    pointer-events: none;
  }
}

.theme-icon {
  font-size: 18px;
}

.theme-text {
  font-size: 14px;
  font-weight: 500;
}

.arrow-icon {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 8px;

  .el-icon {
    font-size: 16px;
  }

  span {
    font-size: 14px;
  }
}
</style>
