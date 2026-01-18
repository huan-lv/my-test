//创建user路由，进行简单验证
const express=require('express')
const router=express.Router()
const authMiddle=require('../middle/auth.js')
const {getUserInfo,deleteUser,addUser,editUser}=require('../controllers/user.js')
router.get('/info',authMiddle,getUserInfo)
router.put('/edit/:id',authMiddle,editUser)
router.delete('/delete/:id',authMiddle,deleteUser)
router.post('/add',authMiddle,addUser)
module.exports=router
