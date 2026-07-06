import { useOnline } from "@/hooks/useonline.ts";
const { updateOnline } = useOnline();
class MyWebSocket {
  //ts中需要先声明类型
  socket: WebSocket | null;
  userId: string | null;
  onMessageCallback: Function | null;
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
  }
  // 连接WebSocket
  connect(userId: string) {
    this.userId = userId;
    // console.log(userId,'userId');
    // 连接WebSocket
    this.socket = new WebSocket(`${import.meta.env.VITE_WS_URL}`);
    if (!this.socket) {
      console.error("WebSocket连接失败");
      return;
    }
    // 监听连接成功事件
    this.socket.onopen = () => {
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
    this.socket.onmessage = (event) => {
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
    this.socket.onerror = (error) => {
      this.reConnect();
      console.error("WebSocket错误:", error);
    };
    //close
    this.socket.close = () => {
      this.stopHeart();
      if (!this.handleClose) {
        this.reConnect();
      }
    };
  }
  //手动关闭
  close() {
    this.handleClose = true;
    this.stopHeart(); // 停止心跳
    if (this.reConnectTimer) clearTimeout(this.reConnectTimer); // 清除重连定时器
    if (this.socket) {
      this.socket.close();
      this.socket = null;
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
          this.reConnect();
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
    //暂停心跳
    this.stopHeart();
    //判断是否手动关闭
    if (this.handleClose) return;
    if (this.maxTempts <= 0) return;
    const delay = Math.pow(2, 5 - this.maxTempts) * 1000; // 2s, 4s, 8s...
    this.reConnectTimer = setTimeout(() => {
      this.maxTempts--;
      if (this.userId) {
        this.connect(this.userId);
      }
    }, delay);
  }
}

export const ws = new MyWebSocket();
