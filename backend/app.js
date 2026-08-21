const express = require("express");
const cors = require("cors");
require("dotenv").config({ path: "../.env" });
const pool = require("./config/db.js");
const path = require("path");
// 关键：引入 http 模块，创建「统一的 HTTP 服务器」
const http = require("http");
const app = express();
//配置session
const session = require("express-session");
// Session 中间件配置
app.use(
  session({
    secret: process.env.JWT_SECRET, // 必需：用于签名 session ID
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite:"strict"
    },
  })
);
//配置cookie
const cookieParser = require("cookie-parser");
app.use(cookieParser());
// 配置 CORS 中间件
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:4173"],
    credentials: true,
  })
);
//转前端的json格式为对象
app.use(express.json());
// 解析 URL-encoded 格式的请求体（例如表单提交）
app.use(express.urlencoded({ extended: true }));
//数据库中间件 在每个请求都会use
app.use((req, res, next) => {
  req.db = pool;
  next();
});
//auth
app.use("/auth", require("./routes/auth.js"));
//user
app.use("/user", require("./routes/user.js"));
//asset
app.use("/asset", require("./routes/asset.js"));
//lang
app.use("/lang", require("./utils/lang.js"));
//双令牌
app.use('/refresh',require('./routes/refresh.js'));
//文件上传
app.use('/upload',require('./routes/chunk.js'))
app.get("/", (_req, res) => {
  res.send("服务器启动成功！这是根路径的响");
});
app.get("/health", (_req, res) => {
  res.send("你好");
});
// 核心1：基于 Express 创建「唯一的 HTTP 服务器」
const PORT = process.env.PORT || 3000;
const server = http.createServer(app);
const WebSocketServer=require('./utils/websocket.js')
const wss=new WebSocketServer(server,pool);
//ai对话端点
app.use("/api", require("./routes/ai.js"));
app.get("/api/health", (_req, res) => {
  res.send("你好");
});
server.listen(PORT, () => {
  console.log(`http://localhost:${PORT}`);
});
