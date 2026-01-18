import { useOnline } from '@/hooks/useonline.ts'
const { updateOnline } = useOnline()
class MyWebSocket {
  //ts中需要先声明类型
  socket: WebSocket | null;
  userId: string | null;
  onMessageCallback: Function | null;
  onmessage: ((event: MessageEvent) => void) | undefined;
  // 发送消息方法
  send(_message: { type: string; userId: string }) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(_message));
    }
  }
  // 构造函数 初始化属性
  constructor() {
    this.socket = null;
    this.userId = null;
    this.onMessageCallback = null;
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
      // 发送登录消息
      this.send({
        type: "login",
        userId: userId,
      });
    };
    //接收消息
    this.socket.onmessage=(event)=>{
        const message = JSON.parse(event.data);
        console.log(message,'message');
        if (this.onMessageCallback) {
          this.onMessageCallback(message);
        }
        // 更新用户状态为在线
        updateOnline(message.userId,message);
    }
    this.socket.onerror = (error) => {
      console.error("WebSocket错误:", error);
    };
  }
}

export const ws = new MyWebSocket();
