// 这里面写创建路由 其他逻辑写在controller里
const { login, register,OAuthLogin } = require('../controllers/auth.js')
const { verifyRefreshToken } = require('../utils/jwt.js')
const express = require("express");
const router = express.Router();
const axios=require("axios")
//登录接口 这里只是进行简单的验证
router.post(
  '/login',
  (req, res, next) => {
    const { username, password } = req.body;
    // console.log(password,'');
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
  // 生成随机 state 并存入 session
  const state = Math.random().toString(36).substring(7);
  req.session.oauthState = state;
  //跳转到github授权后回调到callBack
  // 重定向到 GitHub
  const redirectUrl = `${GITHUB_AUTH_URL}?client_id=${GITHUB_CLIENT_ID}&redirect_uri=http://localhost:3000/auth/github/callback&state=${state}`;
  res.redirect(redirectUrl);
})
router.get('/github/callback', async (req, res,next) => {
  const { code, state } = req.query;
  // console.log(code, state, '1111')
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
  // console.log(tokenRes.data,'tokenRes')
  const accessToken=tokenRes.data.access_token;
  // 通过token得到用户信息
  const userInfo=await axios.get(GITHUB_USER_URL,{
    headers:{Authorization:`Bearer ${accessToken}`}
  });
  const gitUser=userInfo.data;
  // console.log(gitUser);
  //判断当前用户是否注册 
  req.body={username:gitUser.name,password:'123456',roleId:3,status:1};
  next();
},OAuthLogin)
module.exports = router
