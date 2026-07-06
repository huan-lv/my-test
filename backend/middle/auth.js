// 认证中间件 相当于拦截器
const { verifyAccessToken } = require("../utils/jwt.js");
const authMiddle = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");
    // console.log(token,'token')
    if (!token) {
      return res.status(402).json({
        code: 402,
        message: "token不存在,请重新登录",
      });
    }
    const decoded = verifyAccessToken(token);
    //decoded是用户的一些信息
    // console.log(decoded, "decoded");
    req.user = decoded;
    next();
  } catch (err) {
    console.error("err", err);
    return res.status(402).json({
      message: "token过期，请重新登录",
      code: 402,
    });
  }
};
module.exports = authMiddle;
