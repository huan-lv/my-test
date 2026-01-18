import { ref, watch } from 'vue'

const themeMode = ref<'light' | 'dark'>('light')
const isTransitioning = ref(false)
// 初始化主题模式
const initTheme = () => {
  const cacheTheme = localStorage.getItem('app-theme-mode')
  if (cacheTheme && (cacheTheme === 'light' || cacheTheme === 'dark')) {
    themeMode.value = cacheTheme
  } else {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    themeMode.value = prefersDark ? 'dark' : 'light'
  }
  
  applyTheme(themeMode.value, false)
}
// 应用主题模式
const applyTheme = (theme: 'light' | 'dark', withTransition: boolean = true) => {
  const html = document.documentElement
  if (withTransition) {
    isTransitioning.value = true
    html.style.transition = 'background-color 0.3s ease, color 0.3s ease'
  }
  html.className = theme
  html.setAttribute('data-theme', theme)
  if (withTransition) {
    setTimeout(() => {
      html.style.transition = ''
      isTransitioning.value = false
    }, 300)
  }
}
// 切换主题模式
const toggleTheme = () => {
  const newTheme = themeMode.value === 'light' ? 'dark' : 'light'
  themeMode.value = newTheme
  applyTheme(newTheme, true)
  localStorage.setItem('app-theme-mode', newTheme)
}
// 设置主题模式
const setTheme = (theme: 'light' | 'dark') => {
  if (theme !== themeMode.value) {
    themeMode.value = theme
    applyTheme(theme, true)
    localStorage.setItem('app-theme-mode', theme)
  }
}

watch(themeMode, (newVal) => {
  applyTheme(newVal, true)
  localStorage.setItem('app-theme-mode', newVal)
})

export default function useTheme() {
  return {
    themeMode,
    isTransitioning,
    initTheme,
    toggleTheme,
    setTheme
  }
}