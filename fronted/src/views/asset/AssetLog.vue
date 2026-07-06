<template>
  <div class="chunk-upload">
    <h3>文件上传</h3>
    <el-upload
      action="#"
      :auto-upload="false"
      :on-change="handleFileChange"
      :show-file-list="false"
    >
      <el-button type="primary">选择文件</el-button>
    </el-upload>
    <!-- 信息 -->
    <div v-if="file" class="file-info">
      <p>文件名: {{ file.name }}</p>
      <p>大小: {{ formatSize(file.size) }}</p>
      <p>分片数: {{ chunks.length }}</p>
    </div>
    <!-- 操作按钮 -->
    <div class="actions" v-if="file">
      <el-button
        type="success"
        @click="startUpload"
        :loading="uploading && !paused"
        :disabled="paused"
      >
        {{ uploading && !paused ? "上传中..." : "开始上传" }}
      </el-button>

      <el-button v-if="uploading || paused" @click="togglePause">
        {{ paused ? "继续" : "暂停" }}
      </el-button>
      <el-button v-if="uploading || paused" type="danger" @click="cancelUpload">
        取消
      </el-button>
    </div>
    <!-- 进度 -->
    <div v-if="progress > 0" class="progress-area">
      <el-progress :percentage="progress" />
      <p>已上传分片: {{ uploadedCount }} / {{ chunks.length }}</p>
    </div>
  </div>
</template>
<script setup>
import { ref } from "vue";
import { upload, merge } from "@/api/upload";
const CHUNK_SIZE = 2 * 1024 * 1024; //分片大小
//当前文件
const file = ref(null);
//最终分片数组
const chunks = ref([]);
//上传
const uploading = ref(false);
//进度
const progress = ref(0);
const uploadedCount = ref(0);
const paused = ref(false)           // 暂停状态
const abortControllers = ref([])    // 存储 AbortController，用于取消
//分片上传结果
// 文件信息-大小
const formatSize = (bytes) => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return (bytes / Math.pow(k, i)).toFixed(2) + " " + sizes[i];
};
//选择文件
const handleFileChange = (uploadFile) => {
  file.value = uploadFile.raw;
  progress.value = 0;
  uploadedCount.value = 0;
  //分片
  createChunks();
};
//
const createChunks = () => {
  const nowfile = file.value;
  const chunkList = [];
  let cur = 0;
  let index = 0;
  //分片
  while (cur < nowfile.size) {
    const end = Math.min(cur + CHUNK_SIZE, nowfile.size);
    const blob = nowfile.slice(cur, end);
    chunkList.push({
      index,
      blob,
      size: blob.size,
    });
    cur = end;
    index++;
  }

  chunks.value = chunkList;
};
//start上传
const startUpload = async () => {
  if (!file.value || chunks.value.length === 0) return;
  uploading.value = true;
  uploadedCount.value = 0;
  //生成唯一标识hash
  const hash = `${file.value.name}-${file.value.size}-${Date.now()}`;
  try {
    // for (let i = 0; i < chunks.value.length; i++) {
    //   const chunk = chunks.value[i];
    //   const formData = new FormData();
    //   formData.append("chunk", chunk.blob);
    //   formData.append("hash", hash);
    //   formData.append("index", chunk.index);
    //   formData.append("totalChunks", chunks.value.length);
    //   await upload(formData);
    //   uploadedCount.value++;
    //   progress.value = Math.round(
    //     (uploadedCount.value / chunks.value.length) * 100,
    //   );
    // }
    //并发
    await uploadChunksConcurrent(hash);
    //结束
    //合并
    const mergeRes = await merge({
      hash,
      fileName: file.value.name,
      totalChunks: chunks.value.length,
    });
    //
    setTimeout(() => {
      resetState();
    }, 2000);
  } catch (error) {
  } finally {
    uploading.value = false;
  }
};
//并发控制
// 并发上传分片（正确版本）
const uploadChunksConcurrent = async (hash) => {
  const MAX_CONCURRENT = 3;
  return new Promise((resolve, reject) => {
    let running = 0; // 当前正在执行的请求数
    let completed = 0; // 已完成的请求数
    let currentIndex = 0; // 下一个要上传的分片索引
    // 启动下一个上传
    const runNext = () => {
      // 全部完成
      if (completed >= chunks.value.length) {
        resolve();
        return;
      }
      // 还有分片要传，且并发没满
      while (running < MAX_CONCURRENT && currentIndex < chunks.value.length) {
        const chunk = chunks.value[currentIndex];
        currentIndex++;
        running++;
        uploadSingle(chunk, hash)
          .then(() => {
            running--;
            completed++;
            runNext(); // 递归启动下一个
          })
          .catch((err) => {
            reject(err);
          });
      }
    };
    runNext();
  });
};
// 单分片上传
const uploadSingle = async (chunk, hash) => {
  const formData = new FormData();
  formData.append("chunk", chunk.blob);
  formData.append("hash", hash);
  formData.append("index", chunk.index);
  formData.append("totalChunks", chunks.value.length);
  await upload(formData);
  uploadedCount.value++;
  progress.value = Math.round(
    (uploadedCount.value / chunks.value.length) * 100,
  );
};
//重置状态
const resetState = () => {
  file.value = null;
  chunks.value = [];
  uploading.value = false;
  progress.value = 0;
  uploadedCount.value = 0;
};
//
</script>
<style scoped>
.chunk-upload {
  padding: 20px;
  max-width: 600px;
}
.file-info {
  margin: 15px 0;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
}
.file-info p {
  margin: 6px 0;
  color: #606266;
}
.actions {
  margin: 15px 0;
}
.progress-area {
  margin: 20px 0;
}
</style>
