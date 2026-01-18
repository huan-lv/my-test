//作用是 加载并解析项目根目录下的 .env 文件，并将文件中的环境变量注入到 Node.js 的 process.env 对象中
require("dotenv").config({ path: "../../.env" });
// /promise 表示引入的是 mysql2 库的 Promise 风格 API，目的是让数据库操作支持异步编程中的 Promise 语法（配合 async/await 使用）
const mysql = require("mysql2/promise");
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PWD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

//连接数据库
const test = async () => {
  let connection;
  try {
    connection = pool.getConnection();
    // console.log("连接成功");
  } catch (err) {
    console.error("连接失败", err.message);
  } finally {
    if (connection) {
      pool.releaseConnection();
    }
  }
  // connection.release();
};
test();
module.exports = pool;
