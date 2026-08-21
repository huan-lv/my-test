// 认证中间件 相当于拦截器
const { verifyAccessToken } = require("../utils/jwt.js");
const { checkAllReq } = require("../models/authModel.js")
const authMiddle = async (req, res, next) => {
  // 得到完整header
  const header = req.get("Authorization") || "";
  // 数组解构
  const [scheme, token] = header.split(' ');
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({
      code: 401,
      message: "未提供有效登录凭证"
    })
  }
  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (error) {
    return res.status(401).json({
      code: 401,
      message: "登录凭证已失效，请重新登录",
    });
  }

  if (!decoded?.userId) {
    return res.status(401).json({
      code: 401,
      message: "登录凭证无效"
    })
  }
  // ======
  // check
  let checkInfo;
  try {
    checkInfo = await checkAllReq(req.db, decoded.userId);
  } catch (error) {
    console.error("认证查询失败:", error);
    return res.status(500).json({
      code: 500,
      message: "认证服务异常，请稍后重试",
    });
  }

  // Token 对应用户已被删除
  if (!checkInfo) {
    return res.status(401).json({
      code: 401,
      message: "用户不存在或登录已失效",
    });
  }

  // 用户被管理员禁用
  if (Number(checkInfo.status) !== 1) {
    return res.status(403).json({
      code: 403,
      message: "账号已被禁用",
    });
  }
  req.auth = checkInfo;
  return next();
};
// 检查用户是否有权限
const isAllow = (...needPermissions) => {
  return (req, res, next) => {
    const hasPermissions = req.auth?.permissions || [];
    const allowed = needPermissions.every((per) => hasPermissions.includes(per));
    if (!allowed) {
      return res.status(403).json({
        code: 403,
        message: "无权限"
      })
    }
    next()
  }
}
// 相当于两个中间件 第一个验证token并判断当前用户身份
// 第二个判断当前用户是否有操作这个请求的权限
module.exports = authMiddle;
module.exports.isAllow = isAllow