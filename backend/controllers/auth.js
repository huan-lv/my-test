//写详细的登录逻辑
const {
  searchUserByName,
  getUserPermission,
  regUser,
} = require("../models/authModel.js");
const { comPwd, hashPwd } = require("../utils/pwd.js");
const { gernerateAccessToken, gernerateRefreshToken } = require("../utils/jwt.js");
const { getRoleByName } = require("../models/userModel.js");
const { ROLE } = require("../config/permissions.js")
const login = async (req, res) => {
  try {
    const { username, password, isRemember } = req.body;
    // await hashPwd(password)
    //查找用户
    const user = await searchUserByName(req.db, username);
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
    //输入载荷payload 生成token
    const AccessToken = gernerateAccessToken({
      userId: user.id,
    });
    const RefreshToken = gernerateRefreshToken({
      userId: user.id,
    })
    //session
    req.session.refreshToken = RefreshToken;
    req.session.userId = user.id;
    //re
    if (isRemember) {
      req.session.cookie.maxAge = 7 * 24 * 60 * 60 * 1000;//7h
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
    let { username, password } = req.body;

    username =
      typeof username === "string"
        ? username.trim()
        : "";

    if (!username || !password) {
      return res.status(400).json({
        code: 400,
        message: "用户名和密码不能为空",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        code: 400,
        message: "密码不能少于 6 位",
      });
    }

    const existingUser = await searchUserByName(
      req.db,
      username,
    );

    if (existingUser) {
      return res.status(409).json({
        code: 409,
        message: "用户名已存在",
      });
    }

    const defaultRole = await getRoleByName(
      req.db,
      ROLE.USER,
    );

    if (!defaultRole) {
      return res.status(500).json({
        code: 500,
        message: "默认用户角色不存在",
      });
    }

    const hashedPassword = await hashPwd(password);

    const result = await regUser(req.db, [
      username,
      hashedPassword,
      defaultRole.id,
      1,
    ]);

    return res.status(201).json({
      code: 201,
      data: {
        id: result.insertId,
      },
      message: "注册成功",
    });
  } catch (error) {
    console.error("注册失败:", error);

    return res.status(500).json({
      code: 500,
      message: "服务器内部错误",
    });
  }
};
const OAuthLogin = async (req, res, next) => {
  try {
    let { username, password, roleId, status, auth_type } = req.body;
    let user = await searchUserByName(req.db, username);
    if (!user) {
      password = await hashPwd(password);
      const per = await regUser(req.db, [username, null, roleId, status, auth_type]);
      user = per;
    }
    //登录
    //权限
    const permissions = await getUserPermission(req.db, user.role_id);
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
    //用户信息
    const userInfo = {
      userId: user.id,
      username: username,
      role: user.role_id,
    };
    req.user = userInfo;
    // //返回
    // return res.json({
    //   code: 200,
    //   data: {
    //     AccessToken,
    //     userInfo,
    //     permissions,
    //   },
    //   message: "登录成功",
    // });
    next()
  } catch (err) {
    console.error("OAuth2.0出错", err);
    return res.status(500).json({ message: "OAuth2.0出错" });
  }
}
module.exports = { login, register, OAuthLogin };
