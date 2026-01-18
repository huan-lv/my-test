// 这里面写创建路由 其他逻辑写在controller里
const {login,register}=require('../controllers/auth.js')
const express = require("express");
const router = express.Router();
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
router.post('/register',(req,res,next)=>{
  const {username,password}=req.body;
  if(password.length<6){
    return res.status(401).json({
      code:401,
      message:'密码不能少于6位'
    })
  }
  next()
},register)
module.exports=router
