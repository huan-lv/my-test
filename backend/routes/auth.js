// 这里面写创建路由 其他逻辑写在controller里
const { login, register, OAuthLogin } = require('../controllers/auth.js')
const { verifyRefreshToken } = require('../utils/jwt.js')
const express = require("express");
const router = express.Router();
const axios = require("axios")
//登录接口 这里只是进行简单的验证
router.post(
  '/login',
  (req, res, next) => {
    const { username, password } = req.body;
    const errors = [];
    //验证密码 长度不少于6位
    if (password) {
      if (password.length < 6) {
        errors.push({ message: "密码不能少于6位", code: 401 });
      }
    }
    if (errors.length > 0) {
      return res.status(401).json({
        message: "密码不能少于6位",
        code: 401,
      });
    }
    next();
  },
  login
); // 验证通过后，进入 login 控制器处理登录业务
//
router.post('/register', (req, res, next) => {
  const { username, password } = req.body;
  if (password.length < 6) {
    return res.status(401).json({
      code: 401,
      message: '密码不能少于6位'
    })
  }
  next()
}, register)

//OAuth2.0
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET
const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID
const GITHUB_AUTH_URL = 'https://github.com/login/oauth/authorize'
const GITHUB_TOKEN_URL = 'https://github.com/login/oauth/access_token';
const GITHUB_USER_URL = 'https://api.github.com/user';
router.get('/github', (req, res, next) => {
  // 生成随机 state 并存入 session 防csrf
  const state = Math.random().toString(36).substring(7);
  req.session.oauthState = state;
  //跳转到github授权后回调到callBack
  // 重定向到 GitHub
  const redirectUrl = `${GITHUB_AUTH_URL}?client_id=${GITHUB_CLIENT_ID}&redirect_uri=http://localhost:3000/auth/github/callback&state=${state}`;
  res.redirect(redirectUrl);
})
//
router.get('/github/callback', async (req, res, next) => {
  const { code, state } = req.query;
  if (!state || state !== req.session.oauthState) {
    return res.status(400).send("error state");
  };
  delete req.session.oauthState;
  if (!code) {
    return res.status(400), send("error code");
  }
  // 用 code 换取 access_token
  const tokenRes = await axios.post(GITHUB_TOKEN_URL, {
    client_id: GITHUB_CLIENT_ID,
    client_secret: GITHUB_CLIENT_SECRET,
    code: code,
    redirect_uri: 'http://localhost:3000/auth/github/callback'
  }, {
    headers: { Accept: 'application/json' }
  });
  //得到accessToken
  const accessToken = tokenRes.data.access_token;
  // 通过token得到用户信息
  const userInfo = await axios.get(GITHUB_USER_URL, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  // console.log(userInfo, 'oauth-userInfo')
  const gitUser = userInfo.data;
  //判断当前用户是否注册 
  req.body = { username: gitUser.name, roleId: 3, status: 1, auth_type: "github" };
  next();
}, OAuthLogin, (req, res) => {
  // 5. 关键改动：OAuthLogin 已把 Cookie 种好，现在返回弹窗关闭页
  const user = req.user || {}; // 假设 OAuthLogin 把用户信息挂到 req.user
  res.send(`
    <!DOCTYPE html>
    <html>
    <body>
      <script>
        (function() {
          const payload = { 
            type: 'OAUTH_SUCCESS', 
            user: ${JSON.stringify({ id: user.id, username: user.username, role: user.role_id })}
          };
          // 如果有 opener（弹窗模式），通知父窗口
          if (window.opener) {
            window.opener.postMessage(payload, '*');
            window.close();
          } else {
            // 兼容直接访问：跳回首页
            window.location.href = '/';
          }
        })();
      </script>
    </body>
    </html>
  `);
})
module.exports = router
