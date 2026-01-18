<template>
    <div class="chat-container">
        <!-- 标题区域 -->
        <div class="chat-header">
            <h1>🤖 AI对话助手</h1>
            <p class="subtitle">与AI进行智能对话</p>
            <div class="status-indicator" :class="{ 'status-ok': isConnected }">
                {{ isConnected ? '已连接' : '连接中...' }}
            </div>
        </div>

        <!-- 对话历史区域 -->
        <div class="chat-history" ref="chatHistoryRef">
            <div v-for="(msg, index) in conversationHistory" :key="index" class="message" :class="msg.role">
                <div v-if="msg.role === 'user'" class="right-my">
                    <div class="message-avatar">
                        <span>👤</span>
                    </div>
                    <div class="message-content">
                        <!-- <div class="message-role">
                            你
                        </div> -->
                        <div class="message-text">
                            {{ msg.content }}
                        </div>
                        <div class="message-time">
                            {{ msg.timestamp }}
                        </div>
                    </div>
                </div>
                <div v-else class="left-ai">
                    <div class="message-avatar">
                        <span>🤖</span>
                    </div>
                    <div class="message-content">
                        <!-- <div class="message-role">
                            AI对话助手
                        </div> -->
                        <div class="message-text">
                            {{ msg.content }}
                        </div>
                        <div class="message-time">
                            {{ msg.timestamp }}
                        </div>
                    </div>
                </div>
            </div>

            <!-- 加载指示器 -->
            <div v-if="isLoading" class="message ai">
                <div class="message-avatar">🤖</div>
                <div class="loadig-content">
                    <!-- <div class="message-role">AI助手</div> -->
                    <div class="message-text typing-indicator">
                        <span></span><span></span><span></span>
                    </div>
                </div>
            </div>
        </div>

        <!-- 输入区域 -->
        <div class="input-area">
            <textarea v-model="userInput" @keydown.enter.exact.prevent="sendMessage" placeholder="输入您的问题，按Enter发送..."
                :disabled="isLoading" rows="2" class="message-input"></textarea>
            <div class="input-controls">
                <button @click="sendMessage" :disabled="!userInput.trim() || isLoading" class="send-button">
                    <span v-if="!isLoading">发送</span>
                    <span v-else>思考中...</span>
                </button>

                <button @click="clearHistory" :disabled="conversationHistory.length === 0 || isLoading"
                    class="clear-button">
                    清空对话
                </button>
            </div>

            <div class="hint">
                提示: 按Enter发送消息,Shift+Enter换行
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, watch } from 'vue';
import axios from 'axios';
import { getAiStream, getAiHealth } from '@/api/ai';
// 响应式数据
const userInput = ref('');
const conversationHistory = ref([]);
const isLoading = ref(false);
const isConnected = ref(false);
const chatHistoryRef = ref(null);
const baseUrl = import.meta.env.VITE_API_BASE_URL;
const checkConnection = async () => {
    try {
        const res = await getAiHealth()
        if (res) isConnected.value = true
    } catch (err) {
        console.log(err);
    }
}
//// 提取清理后的段落
function extractCleanParagraphs(text) {
    // 分割成段落
    const paragraphs = text.split(/\n+/);

    return paragraphs
        .map(paragraph => {
            // 跳过分割线、空行
            if (/^[-*_]{3,}$/.test(paragraph) || paragraph.trim() === '') {
                return null;
            }

            // 清理每个段落
            let cleaned = paragraph
                // 去除格式标记但保留文字
                .replace(/\*\*(.*?)\*\*/g, '$1')
                .replace(/\*(.*?)\*/g, '$1')
                .replace(/`(.*?)`/g, '$1')
                // 去除链接标记，保留文字
                .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
                // 去除行首的列表标记
                .replace(/^[*-]\s+/, '')
                .replace(/^\d+\.\s+/, '')
                // 去除行首的标题标记
                .replace(/^#{1,6}\s+/, '')
                // 去除多余的空白
                .trim();

            return cleaned;
        })
        .filter(Boolean)  // 过滤掉null
        .join('\n');
}
// 发送消息到AI
const sendMessage = async () => {
    const message = userInput.value.trim();
    if (!message || isLoading.value) return;
    // 添加用户消息到历史
    const userMessage = {
        role: 'user',
        content: message,
        timestamp: getCurrentTime()
    };
    conversationHistory.value.push(userMessage);
    // 清空输入框
    userInput.value = '';
    // 设置加载状态
    isLoading.value = true;
    try {
        // 准备发送给后端的对话历史（不包含时间戳）
        const historyForApi = conversationHistory.value.map(msg => ({
            role: msg.role,
            content: msg.content
        }));
        // 发送请求到后端
        const response = await getAiStream({
            message: message,
            conversationHistory: historyForApi.slice(0, -1) // 排除刚添加的用户消息
        });
        console.log(response.message, 'response');
        if (response) {
            const ecxactText = extractCleanParagraphs(response.message.content)
            const rightMessage = {
                role: response.message.role,
                content: ecxactText,
                timestamp: getCurrentTime()
            }
            conversationHistory.value.push(rightMessage)
            console.log(conversationHistory, 'conversationHistory');
        }
    } catch (error) {
        console.error('发送消息失败:', error);
        // 添加错误消息到历史
        const errorMessage = {
            role: 'assistant',
            content: `嘻嘻，出错了`,
            timestamp: getCurrentTime()
        };
        conversationHistory.value.push(errorMessage);

    } finally {
        isLoading.value = false;
        scrollToBottom();
    }
};


// 清空对话历史
const clearHistory = () => {
    if (confirm('确定要清空对话历史吗？')) {
        conversationHistory.value = [];
        localStorage.removeItem('ai-chat-history');
    }
};

// 获取当前时间
const getCurrentTime = () => {
    const now = new Date();
    return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
};

// 滚动到底部
const scrollToBottom = () => {
    nextTick(() => {
        if (chatHistoryRef.value) {
            chatHistoryRef.value.scrollTop = chatHistoryRef.value.scrollHeight;
        }
    });
};

// 监听对话历史变化，自动滚动
watch(conversationHistory, () => {
    scrollToBottom();
}, { deep: true });

// 从本地存储加载历史记录
const loadHistory = () => {
    const saved = localStorage.getItem('ai-chat-history');
    if (saved) {
        try {
            conversationHistory.value = JSON.parse(saved);
        } catch (e) {
            console.error('加载历史记录失败:', e);
        }
    }
};

// 保存历史记录到本地存储
const saveHistory = () => {
    localStorage.setItem('ai-chat-history', JSON.stringify(conversationHistory.value));
};

// 监听历史记录变化并保存
watch(conversationHistory, () => {
    saveHistory();
}, { deep: true });

// 组件挂载时执行
onMounted(() => {
    checkConnection();
    loadHistory();
    scrollToBottom();
});
</script>

<style scoped>
.chat-container {
    display: flex;
    flex-direction: column;
    height: 84vh;
    width: 60vw;
    margin: 0 auto;
    padding: 20px;
    background-color: var(--el-bg-color-page);
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
    transition: background-color 0.3s ease;
}

.chat-header {
    text-align: center;
    margin-bottom: 20px;
    padding-bottom: 20px;
    border-bottom: 1px solid var(--el-border-color);
    transition: border-color 0.3s ease;
}

.chat-header h1 {
    margin: 0;
    color: var(--el-text-color-primary);
    font-size: 28px;
}

.subtitle {
    margin: 8px 0 16px;
    color: var(--el-text-color-secondary);
    font-size: 14px;
}

.status-indicator {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 500;
    background-color: var(--el-color-danger);
    color: white;
}

.status-ok {
    background-color: var(--el-color-success);
}

.chat-history {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    background-color: var(--card-bg);
    border-radius: 12px;
    margin-bottom: 20px;
    box-shadow: var(--el-box-shadow-light);
    transition: background-color 0.3s ease;
}

.message {
    display: flex;
    margin-bottom: 24px;
    animation: fadeIn 0.3s ease;
    position: relative;
}

.message .right-my {
    width: 100%;
    height: 100%;
    justify-content: flex-end;
    align-items: center;
}

.message .left-ai {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin-top: 50px;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(10px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.message-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    flex-shrink: 0;
}

.message.user .message-avatar {
    position: absolute;
    right: 0;
    background-color: var(--el-color-primary-light-9);
}

.message.ai .message-avatar {
    position: absolute;
    left: 0;
    background-color: var(--el-color-warning-light-9);
}

.right-my .message-content {
    position: absolute;
    right: 50px;
    flex: 1;
    max-width: calc(100% - 52px);
}

.left-ai .message-content {
    flex: 1;
    max-width: calc(100% - 52px);
}

.message-role {
    font-weight: 600;
    margin-bottom: 4px;
    font-size: 14px;
    color: var(--el-text-color-secondary);
}

.message.message-role {
    color: var(--el-color-primary);
}

.message .message-role {
    color: var(--el-color-warning);
}

.message-text {
    display: flex;
    padding: 12px 16px;
    border-radius: 18px;
    line-height: 1.5;
    font-size: 15px;
    word-wrap: break-word;
    background-color: var(--el-fill-color-light);
    color: var(--el-text-color-primary);
    transition: background-color 0.3s ease;
}

.message .right-my .message-text {
    display: inline-flex;
    justify-content: flex-end;
    align-items: center;
    background-color: var(--el-color-primary-light-9);
    border-top-right-radius: 4px;
}

.message .left-ai .message-text {
    justify-content: flex-start;
    align-items: center;
    background-color: var(--el-fill-color-light);
    border-top-left-radius: 4px;
}

.message-time {
    font-size: 11px;
    color: var(--el-text-color-placeholder);
    margin-top: 4px;
    margin-left: 8px;
}

.loadig-content {
    flex: 2;
    max-width: calc(100% - 52px);
}

.loadig-content .message-text {
    margin-left: 40px;
}

.typing-indicator {
    display: flex;
    align-items: center;
    height: 24px;
}

.typing-indicator span {
    height: 8px;
    width: 8px;
    background-color: var(--el-text-color-placeholder);
    border-radius: 50%;
    display: inline-block;
    margin-right: 4px;
    animation: typing 1.4s infinite both;
}

.typing-indicator span:nth-child(2) {
    animation-delay: 0.2s;
}

.typing-indicator span:nth-child(3) {
    animation-delay: 0.4s;
}

@keyframes typing {
    0%,
    60%,
    100% {
        transform: translateY(0);
    }

    30% {
        transform: translateY(-8px);
    }
}

.input-area {
    background-color: var(--card-bg);
    padding: 20px;
    border-radius: 12px;
    box-shadow: var(--el-box-shadow-light);
    transition: background-color 0.3s ease;
}

.message-input {
    width: 97%;
    padding: 14px;
    border: 1px solid var(--el-border-color);
    border-radius: 8px;
    font-size: 15px;
    resize: none;
    font-family: inherit;
    margin-bottom: 12px;
    background-color: var(--input-bg);
    color: var(--el-text-color-primary);
    transition: border-color 0.2s, background-color 0.3s ease;
}

.message-input:focus {
    outline: none;
    border-color: var(--input-focus-border);
}

.message-input:disabled {
    background-color: var(--el-fill-color-dark);
    cursor: not-allowed;
}

.input-controls {
    display: flex;
    gap: 12px;
    margin-bottom: 8px;
}

.send-button,
.clear-button {
    padding: 10px 24px;
    border: none;
    border-radius: 8px;
    font-weight: 600;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.2s;
}

.send-button {
    background-color: var(--el-color-success);
    color: white;
    flex: 1;
}

.send-button:hover:not(:disabled) {
    background-color: var(--el-color-success-light-3);
}

.send-button:disabled {
    background-color: var(--el-text-color-placeholder);
    cursor: not-allowed;
}

.clear-button {
    background-color: var(--el-fill-color-light);
    color: var(--el-text-color-secondary);
    border: 1px solid var(--el-border-color);
}

.clear-button:hover:not(:disabled) {
    background-color: var(--el-fill-color);
}

.clear-button:disabled {
    color: var(--el-text-color-placeholder);
    cursor: not-allowed;
}

.hint {
    font-size: 12px;
    color: var(--el-text-color-placeholder);
    text-align: center;
}
</style>