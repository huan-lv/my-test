//创建user路由，进行简单验证
const express=require('express')
const router=express.Router()
const authMiddle=require('../middle/auth.js')
const {getAssetInfo,addAsset,deleteAsset,editAsset}=require('../controllers/asset.js')
router.get('/info/:id',authMiddle,getAssetInfo)
router.post('/add',authMiddle,addAsset)
router.delete('/delete/:id',authMiddle,deleteAsset)
router.put('/edit/:id',authMiddle,editAsset)
module.exports=router
