const { OpenAI } = require("openai");
const openai = new OpenAI({
  apiKey: process.env.apikey,
  baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  timeout: 30000, // 30秒超时
  maxRetries: 2, // 重试次数
});

let enable_thinking = true;

const getAIChat = async (req, res) => {
  try {
    const { message, conHistory = [] } = req.body;
    // 验证输入
    if (!message || typeof message !== "string") {
      return res.status(400).json({
        code: 400,
        message: "输入不能为空",
      });
    }
    // 构建对话历史格式
    const messages = conHistory.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));
    // 添加用户新消息
    messages.push({ role: "user", content: message });
    // 调用AI Api
    const completion = await openai.chat.completions.create({
      model: "qwen3-vl-plus",
      messages: messages,
      enable_thinking: enable_thinking,
      thinking_budget: 81920,
    });
    const response=completion.choices[0].message
    // console.log(completion.choices[0].message,'compl');
    res.status(201).json({
        code:201,
        message:response
    })
  } catch (error) {
    console.error("AI服务错误:", error);
    // 详细的错误处理
    let errorMessage = 'AI服务暂时不可用';
    let statusCode = 500;
    if (error.response) {
      errorMessage = `AI服务错误: ${error.response.status}`;
      statusCode = error.response.status;
    } else if (error.request) {
      errorMessage = '无法连接到AI服务';
    } else if (error.message.includes('timeout')) {
      errorMessage = '请求超时，请稍后重试';
    }
  }
};

module.exports = { getAIChat };