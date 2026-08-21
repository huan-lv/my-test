import { useOnline } from "@/hooks/useonline.ts";
const { updateOnline } = useOnline();
class MyWebSocket {
  //ts中需要先声明类型
  socket: WebSocket | null;
  userId: string | null;
  onMessageCallback: Function | null;
  token: string | null
  //
  onmessage: ((event: MessageEvent) => void) | undefined;
  // 发送消息方法
  send(_message: { type: string; userId: string }) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(_message));
    }
  }
  //手动关闭
  handleClose: boolean;
  //心跳检测
  heartTimer: number | null;
  heartTimeout: number | null;
  //断线重连
  reConnectTimer: number | null;
  maxTempts: number;
  // 构造函数 初始化属性
  constructor() {
    this.socket = null;
    this.userId = null;
    this.onMessageCallback = null;

    this.handleClose = false;
    this.heartTimeout = null;
    this.heartTimer = null;

    this.maxTempts = 5;
    this.reConnectTimer = null;
    //
    this.token = null;
  }
  // 连接WebSocket
  connect(userId: string, token: string) {
    this.userId = userId;
    this.token = token;
    this.handleClose = false;
    // 连接WebSocket
    const socket = new WebSocket(`${import.meta.env.VITE_WS_URL}?token=${encodeURIComponent(token)}`);
    this.socket = socket
    if (!this.socket) {
      console.error("WebSocket连接失败");
      return;
    }
    //后续监听绑定在局部socket上
    // 监听连接成功事件
    socket.onopen = () => {
      console.log("WebSocket连接成功");
      this.maxTempts = 5;
      // 发送登录消息
      this.send({
        type: "login",
        userId: userId,
      });
      this.startHeart();
    };
    //接收消息
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      // console.log(message, "message");
      //接受pong
      if (message.type === "pong") {
        if (this.heartTimeout) {
          //清除heartTimeout
          clearTimeout(this.heartTimeout);
          this.heartTimeout = null;
        }
        return;
      }
      if (this.onMessageCallback) {
        this.onMessageCallback(message);
      }
      // 更新用户状态为在线
      updateOnline(message.userId, message);
    };
    //error
    socket.onerror = (error) => {
      console.error("WebSocket错误:", error);
      socket.close();
    };
    //close
    socket.onclose = () => {
      // 防止“旧连接晚一步触发 close 事件”时，把已经建立好的新连接误清空
      if (this.socket !== socket) {
        return
      }
      this.socket = null;
      this.stopHeart();
      if (!this.handleClose) {
        this.reConnect()
      }
    }
  }
  //手动关闭
  close() {
    this.handleClose = true;
    this.stopHeart(); // 停止心跳
    if (this.reConnectTimer) {
      clearTimeout(this.reConnectTimer);
      this.reConnectTimer = null;
    } // 清除重连定时器
    const socket = this.socket;
    this.socket = null;

    if (socket) {
      socket.close(1000, "用户主动退出");
    }
  }
  // 心跳机制
  startHeart() {
    //固定每30s发送一次心跳
    this.heartTimer = setInterval(() => {
      if (this.socket && this.socket.readyState === WebSocket.OPEN) {
        this.send({
          type: "ping",
          userId: this.userId!,
        });
        //超时检测
        this.heartTimeout = setTimeout(() => {
          if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            this.socket.close(4000, "心跳超时");
          }
        }, 10000);
      }
    }, 30000);
  }
  //暂停心跳
  stopHeart() {
    if (this.heartTimer) {
      clearInterval(this.heartTimer);
      this.heartTimer = null;
    }
    if (this.heartTimeout) {
      clearTimeout(this.heartTimeout);
      this.heartTimeout = null;
    }
  }
  //断线重连
  reConnect() {
    this.reConnectTimer = null;
    //暂停心跳
    this.stopHeart();
    //判断是否手动关闭
    if (this.handleClose) return;
    if (this.maxTempts <= 0) return;
    if (this.reConnectTimer) return;
    if (!this.userId || !this.token) return;
    const delay = Math.pow(2, 5 - this.maxTempts) * 1000; // 1s，2s, 4s, 8s...
    this.reConnectTimer = setTimeout(() => {
      this.reConnectTimer = null;
      this.maxTempts--;

      if (this.userId && this.token) {
        this.connect(this.userId, this.token);
      }
    }, delay);
  }
}

export const ws = new MyWebSocket();
