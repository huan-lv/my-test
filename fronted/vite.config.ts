import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { resolve } from "path"; //添加路径解析
//Gzip/Brotli压缩
import viteCompression from "vite-plugin-compression";
// https://vite.dev/config/
export default defineConfig({
  //配置base 打包后的文件位置
  base: "./",
  envPrefix: "VITE_", //环境变量前缀配置
  plugins: [
    //识别.vue组件
    //<template>  → 编译为 render 函数
    // <script>    → 编译为 JavaScript
    // <style>     → 提取为 CSS 或 CSS modules
    vue(),
    //压缩 这里是压缩js代码本身
    viteCompression({
      verbose: true, //控制台显示压缩结果
      disable: false,
      threshold: 10240,
      algorithm: "gzip", //压缩算法
      ext: ".gz",
    }),
    //可以配置自动导入组件（不用导入.vue组件了） API（就是使用ref这些时不用import导入了）等
  ],
  //配置别名
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
      "@components": resolve(__dirname, "src/components"),
      "@views": resolve(__dirname, "src/views"),
    },
  },
  //优化依赖预构建(并行)
  //依赖预构建：提前打包第三方库
  //转换第三方库为 ES Module
  //缓存依赖，提升开发速度
  //优化生产构建
  optimizeDeps: {
    //预构建依赖
    include: [
      "vue",
      "vue-router",
      "pinia",
      "pinia-plugin-persistedstate",
      "element-plus",
      "@element-plus/icons-vue",
      "axios",
    ],
    //排除的依赖
    exclude: [],
  },
  //开发服务器配置
  server: {
    //这里host 0.0.0.0表示允许外部网络访问
    //这里写可访问的ip地址
    host: "0.0.0.0",
    //默认启用的端口
    port: 5173,
    // open: true, //自动打开浏览器
    cors: true, //跨域  控制谁可以访问 Vite 开发服务器
    //cors详细配置
    // cors: {
    //   origin: "http://localhost:8080", // 允许的源
    //   credentials: true, // 允许发送cookies
    //   methods: ["GET", "POST", "PUT", "DELETE"],
    //   allowedHeaders: ["Content-Type", "Authorization"],
    // },
    //解决开发环境跨域(dev环境) 决定哪些请求的路径允许返回到后端
    proxy: {
      //注意：preview与dev命令下代理的问题
      // "/auth": {
      //   target: "http://localhost:3000",
      //   changeOrigin: true,
      //   timeout: 5000,
      //   //自行判断是否需要对前端发起的api进行修改
      //   // rewrite: (path) => path.replace(/^\/api/, "/api"),
      // },
      // "/asset": {
      //   target: "http://localhost:3000",
      //   changeOrigin: true,
      //   timeout: 5000,
      // },
    },
  },
  //构建配置
  build: {
    target: "es2015",
    //输出目录
    outDir: "dist",
    //静态资源目录
    assetsDir: "assets",
    emptyOutDir: true, // 默认为 true，构建前清空 dist
    //代码压缩 这里压缩是移除log等
    minify: "terser",
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    sourcemap: false, //关闭sourcemap
    assetsInlineLimit: 4096, //静态资源输出配置 4kb以下转base64
    //代码分割配置
    rollupOptions: {
      //就是把代码从打包成一个文件分割成多个
      output: {
        //动态加载的文件(动态加载的路由) 即打包后对文件的命名
        chunkFileNames: "js/[name]-[hash].js",
        // 添加静态资源命名规则
        assetFileNames: "assets/[name]-[hash][extname]",
        //入口文件
        entryFileNames: "js/[name]-[hash].js",
        //这里决定代码的分包策略（哪些代码放在一个包里）
        manualChunks: {
          "vue-core": ["vue", "vue-router", "pinia"], //vue的框架
          "ul-packge": ["element-plus", "@element-plus/icons-vue"], //UI
          // echarts: ["echarts"],
          utils: ["axios", "dayjs"], //工具函数
        },
      },
    },
    chunkSizeWarningLimit: 1024, //1MB
  },
});
