//创建user路由，进行简单验证
const express = require('express')
const router = express.Router()
const authMiddle = require('../middle/auth.js')
const { isAllow } = authMiddle;
const { getUserInfo, deleteUser, addUser, editUser } = require('../controllers/user.js');
const { PERMISSION } = require('../config/permissions.js');
router.get('/info', authMiddle,isAllow(PERMISSION.USER_READ), getUserInfo)
router.put('/edit/:id', authMiddle,isAllow(PERMISSION.USER_UPDATE), editUser)
router.delete('/delete/:id', authMiddle,isAllow(PERMISSION.USER_DELETE), deleteUser)
router.post('/add', authMiddle,isAllow(PERMISSION.USER_CREATE), addUser)
module.exports = router
