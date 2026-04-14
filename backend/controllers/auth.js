//写详细的登录逻辑
const {
  searchUserByName,
  getUserPermission,
  regUser,
} = require("../models/authModel.js");
const { comPwd, hashPwd } = require("../utils/pwd.js");
const { gernerateAccessToken, gernerateRefreshToken } = require("../utils/jwt.js");
const login = async (req, res) => {
  try {
    const { username, password, isRemember } = req.body;
    // await hashPwd(password)
    //查找用户
    const user = await searchUserByName(req.db, username);
    // console.log(user, "user");
    if (!user) {
      return res.status(401).json({
        message: "用户不存在",
        code: 401,
      });
    }
    if (user.status !== 1) {
      return res.status(401).json({
        message: "账号被禁用",
        code: 401,
      });
    }
    //验证密码
    const verifyPwd = await comPwd(password, user.password);
    if (!verifyPwd) {
      return res.status(401).json({
        message: "密码错误",
        code: 401,
      });
    }
    //得到该用户的权限名
    const permissions = await getUserPermission(req.db, user.role_id);
    // console.log(permissions, "permissions");
    //生成token
    const AccessToken = gernerateAccessToken({
      userId: user.id,
    });
    // console.log(isRemember, "isRemember");
    //re
    if (isRemember) {
      const RefreshToken = gernerateRefreshToken({
        userId: user.id,
      })
      //session
      req.session.refreshToken = RefreshToken;
      req.session.userId = user.id;
      req.session.cookie.maxAge = 7 * 60 * 60 * 1000;//7h
      // console.log('生成了refreshToken')
    }
    //用户信息
    const userInfo = {
      userId: user.id,
      username: username,
      role: user.role_id,
    };
    //
    return res.json({
      code: 200,
      data: {
        AccessToken,
        userInfo,
        permissions,
      },
      message: "登录成功",
    });
  } catch (err) {
    console.error("登录错误", err);
    return res.status(500).json({ message: "登录失败" });
  }
};
//注册用户
const register = async (req, res) => {
  try {
    let { username, password, roleId, status } = req.body;
    //加密
    password = await hashPwd(password);
    const per = await regUser(req.db, [username, password, roleId, status]);
    return res.status(200).json({
      code: 200,
      message: "注册成功",
    });
  } catch (err) {
    console.log(err, "错误");
    return res.status(500).json({
      code: 500,
      message: "服务错误",
    });
  }
};
const OAuthLogin = async (req, res) => {
  try {
    let { username, password, roleId, status } = req.body;
    // console.log(username, 'username')
    const user = await searchUserByName(req.db, username);
    console.log(user, 'user')
    if (!user) {
      password = await hashPwd(password);
      const per = await regUser(req.db, [username, password, roleId, status]);
      // return res.status(200).json({
      //   code: 200,
      //   message: "注册成功",
      // });
    }
    //登录
    //权限
    const permissions = await getUserPermission(req.db, user.role_id);
    // console.log(permissions, "permissions");
    //生成token
    const AccessToken = gernerateAccessToken({
      userId: user.id,
    });
    //refreshToken
    const RefreshToken = gernerateRefreshToken({
      userId: user.id,
    })
    //session
    req.session.refreshToken = RefreshToken;
    req.session.userId = user.id;
    req.session.cookie.maxAge = 7 * 60 * 60 * 1000;//7h
    // console.log('生成了refreshToken')
    //用户信息
    const userInfo = {
      userId: user.id,
      username: username,
      role: user.role_id,
    };
    res.redirect('http://localhost:5173');

    //返回
    return res.json({
      code: 200,
      data: {
        AccessToken,
        userInfo,
        permissions,
      },
      message: "登录成功",
    });

  } catch (err) {
    console.error("OAuth2.0出错", err);
    return res.status(500).json({ message: "OAuth2.0出错" });
  }
}
module.exports = { login, register, OAuthLogin };
