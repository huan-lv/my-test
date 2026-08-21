//创建user路由，进行简单验证
const express=require('express')
const router=express.Router()
const authMiddle=require('../middle/auth.js')
const {isAllow}=authMiddle;
const { PERMISSION } = require("../config/permissions.js");
const {getAssetInfo,addAsset,deleteAsset,editAsset,getAssetList}=require('../controllers/asset.js')
// 
router.get('/list',authMiddle,isAllow(PERMISSION.ASSET_READ),getAssetList)
router.get('/info',authMiddle,isAllow(PERMISSION.ASSET_READ),getAssetInfo)
router.post('/add',authMiddle,isAllow(PERMISSION.ASSET_CREATE),addAsset)
router.delete('/delete/:id',authMiddle,isAllow(PERMISSION.ASSET_DELETE),deleteAsset)
router.put('/edit/:id',authMiddle,isAllow(PERMISSION.ASSET_UPDATE),editAsset)
module.exports=router
