const redis = require('redis');
const redisClient = redis.createClient({
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT,
    password: process.env.REDIS_PASSWORD,
})
const connectRedis = async () => {
    try {
        await redisClient.connect();
        console.log('Redis 连接成功');
    } catch (err) {
        console.error('Redis 连接错误:', err);
    }
}
// 作用是将用户类型和用户ID存储到 Redis 中
async function setRedis(userId, msg) {
    try {
        await redisClient.hSet(`user:${userId}`, {
            msg
        })
        await redisClient.expire(`user:${userId}`, 60 * 5);
        await redisClient.sAdd('online:user', userId);
    } catch (err) {
        console.error('Redis 设置错误:', err);
    }
}
// 作用是从 Redis 中获取用户类型和用户ID
async function getOnlineRedis(){
    try {
        //得到在线用户
        const user = await redisClient.sMembers('online:user');
        return user;
    } catch (err) {
        console.error('Redis 获取错误:', err);
    }
}
// 作用是从 Redis 中删除用户类型和用户ID
async function delRedis(userId) {
  try {
    await redisClient.del(`user:${userId}`)
    await redisClient.sRem('online:user', userId)
    console.log(`用户 ${userId} 信息已从 Redis 删除`)
  } catch (err) {
    console.error('从 Redis 删除用户信息失败:', err)
  }
}
// 导出 Redis 客户端
module.exports = {redisClient,setRedis,getOnlineRedis,delRedis,connectRedis};
