const WebSocket = require("ws");
const { verifyAccessToken } = require("../utils/jwt.js")
//操作数据库 得到用户所有信息
const { checkAllReq } = require("../models/authModel.js");
// set不是键值对 set对象区别于其他只是可以调用类似于键值对的方法.size add delete等
// 现在map存储键：userId 值：对应set对象的ws连接
const onMap = new Map();
class WebSocketServer {
  constructor(server, db) {
    // ws 创建服务端时需要传 { server }
    this.wss = new WebSocket.Server({ server });
    this.init();
    //用于进行token验证 认证连接时要用的数据库能力
    this.db = db;
  }

  init() {
    this.wss.on("connection", async (ws, request) => {
      //验证登录用户
      const auth = await this.Connection(request);
      if (!auth) {
        ws.close(1008, "登录凭证无效")
        return
      }
      //完整信息挂载在ws下
      ws.auth = auth;
      //分发上线消息
      const isFirstConnect=this.handleLogin(ws);
      if(isFirstConnect&&ws.auth.userId!==1){
        this.onlineToAdmin({
          type:"userOnline",
          userId:ws.auth.userId,
          msg:`用户${ws.auth.userId}上线`
        })
      }
      //下线逻辑-通过ws.on来监听
      //此处是监听 所有会断掉ws当前用户连接都会执行此函数
      ws.on('close',()=>{
        const isLastoff=this.handleLogout(ws);
        if(isLastoff&&ws.auth.userId!==1) {
          this.onlineToAdmin({
            type:"userOffline",
            userId:ws.auth.userId,
            msg:`用户${ws.auth.userId}下线`
          })
        }
      })
      ws.on("message", (message) => {
        const msg = JSON.parse(message.toString());
        // console.log(msg, "用户发送的消息");
        const userId = ws.auth.userId;
        switch (msg.type) {
          case "login":
            break;
          case "logout":
            //此处执行后会调用ws.on(close)
            ws.close(1000,"用户主动退出")
            break;
          case "message":

            this.handleMessage(ws, msg);
            break;
          case "ping":
            ws.send(JSON.stringify({
              type: 'pong',
            }));
            break;
          default:
            console.log("未知消息类型");
        }
      });
    });
  }
  //验证用户 token验证  成功后返回载荷+时间
  async Connection(request) {
    // request.url得到前端传入地址的？后面部分
    const url = new URL(request.url, "ws://localhost")//url对象
    const token = url.searchParams.get("token");
    if (!token) return null;
    try {
      const decoded = verifyAccessToken(token)
      const userId = Number(decoded?.userId)
      if (!Number.isInteger(userId) || userId <= 0) {
        return null;
      }
      const auth = await checkAllReq(this.db, userId);
      //判断用户状态
      if (!auth || Number(auth.status) !== 1) return null;
      return auth;
    } catch (err) {
      return null;
    }
  }
  // 链路：用户可以开多个标签页 只记录首次的登录链接提醒上线
  // 关闭标签页以最后一个为准进行提醒下线
  // 处理登录消息 --首次登录即算上线
  handleLogin(ws) {
    const userId = ws.auth.userId;
    let userSockets = onMap.get(userId);
    if (!userSockets) {
      userSockets = new Set();
      onMap.set(userId, userSockets);
    }
    // 判断是否首次登录
    const isFirst = userSockets.size === 0;
    userSockets.add(ws);
    return isFirst;
  }
  // 处理登出消息
  handleLogout(ws) {
    const userId = ws.auth.userId;
    const userSockets = onMap.get(userId);
    //这里是看有没有登录
    if (!userSockets) {
      return false;
    }
    //判断登出
    userSockets.delete(ws);
    if (userSockets.size > 0) {
      return false;
    }
    onMap.delete(userId);
    return true;
  }
  //分发用户上线消息给所有admin
  onlineToAdmin(payload) {
    const adminSockets = onMap.get(1);

    if (!adminSockets) return;
    const data = JSON.stringify(payload);
    for (const socket of adminSockets) {
      if (socket.readyState === WebSocket.OPEN) socket.send(data);
    }
  }
  handleMessage(ws, msg) {
    const message = { ...msg, userId: ws.auth.userId }
    console.log("收到消息:", message);
  }
}

module.exports = WebSocketServer;
