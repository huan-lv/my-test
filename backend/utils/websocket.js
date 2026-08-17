const WebSocket = require("ws");
const onMap = new Map();
class WebSocketServer {
  constructor(server) {
    this.wss = new WebSocket.Server(server);
    this.init();
  }

  init() {
    this.wss.on("connection", (ws) => {
      // console.log("wss连接成功");
      ws.on("message", (message) => {
        const msg = JSON.parse(message.toString());
        // console.log(msg, "用户发送的消息");
        const userId = msg.userId;
        switch (msg.type) {
          case "login":
            this.handleLogin(ws, msg);
            if (userId !== 1) {
              // setRedis(userId, msg);
              if (onMap.has(1)) {
                onMap.get(1).send(
                  JSON.stringify({
                    type: "userOnline",
                    userId: userId,
                    msg: `用户${userId}上线了`,
                  })
                );
              }
            }
            break;
          case "logout":
            this.handleLogout(msg);
            if (userId !== 1&&onMap.has(1)) {
              // setRedis(userId, msg);
              onMap.get(1).send(
                JSON.stringify({
                  type: "userOffline",
                  userId: userId,
                  msg: `用户${userId}下线了`,
                })
              );
            }
            break;
          case "message":
            this.handleMessage(msg);
            break;
          case "ping":
            onMap.get(userId).send(JSON.stringify({
              type: 'pong',
              userId: this.userId
            }));
            break;
          default:
            console.log("未知消息类型");
        }
      });
    });
  }
  // 处理登录消息
  handleLogin(ws, msg) {
    const userId = msg.userId;
    onMap.set(userId, ws);
    console.log(onMap,'onMap')
    ws.userId = userId;
    // console.log(`用户 ${userId} 登录成功`,ws);
  }
  // 处理登出消息
  handleLogout(msg) {
    const userId = msg.userId;
    onMap.delete(userId);
    // console.log(`用户 ${userId} 登出`);
  }

  handleMessage(msg) {
    console.log("收到消息:", msg);
  }
}

module.exports = WebSocketServer;
