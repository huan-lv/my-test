// 导入模型函数
const {
  getAllAsset,
  getAssetsByOwner,
  addAssetData,
  deleteAssetData,
  editAssetData,
  getAssetListData,
} = require("../models/assetModel");
const { isSuperRole } = require("../config/permissions")
// =====
// 统一数据类型 string .trim()
const normalizedAsset = (body) => {
  const { name, category, status, description, value } = body;
  return {
    name: typeof name === "string" ? name.trim() : "",
    category: typeof category === "string" ? category.trim() : "",
    status: String(status ?? "").trim(),
    description: typeof description === "string" ? description.trim() : "",
    value: Number(value)
  }
}
///是否是有效数据
const validAsset = (asset) => {
  if (
    !asset.name ||
    !asset.category ||
    !asset.status ||
    !asset.description
  ) {
    return "资产名称、分类、状态和描述不能为空";
  }

  if (!Number.isFinite(asset.value) || asset.value < 0) {
    return "资产价值必须是大于等于 0 的数字";
  }

  return null;
}
// =====
//得到当前用户资产信息
const getAssetInfo = async (req, res) => {
  try {
    // 判断role再获取asset
    const assets = isSuperRole(req.auth.role) ? await getAllAsset(req.db) : await getAssetsByOwner(req.db, req.auth.userId);
    return res.status(200).json({
      code: 200,
      data: {
        asset: assets
      },
      message: "获取资产成功"
    })
  } catch (err) {
    console.error("获取资产信息失败:", err);
    return res.status(500).json({
      code: 500,
      message: "服务器连接错误"
    })
  }
};
//list分页
const getAssetList=async (req,res)=>{
  try {
    // console.log(req.query)
    //当前页
    const page=Math.max(Number(req.query.page)||1,1);
    //当前页展示条数
    const pageSize=Math.min(Number(req.query.pageSize)||10,100)
    //keyWordds
    const keyword=typeof req.query.keyword==="string"?req.query.keyword.trim():'';
    // console.log(page,pageSize,keyword,'page,pageSize,keyword')
    //角色判断
    const role=isSuperRole(req.auth.role)?null:req.auth.userId;
    const result=await getAssetListData(req.db,{page,pageSize,keyword},role);
    return res.json({
      code:200,
      data:{
        list:result.list,
        pagination:{
          page,
          pageSize,
          total:result.total
        },
      },
      message:"获取资产成功"
    })
  }catch(err){
    console.error("获取资产列表失败",err);
    return res.status(500).json({
      code:500,
      message:"服务器内部错误"
    })
  }
}
//添加资产
const addAsset = async (req, res) => {
  try {
    // 格式化数据
    const normalAsset = normalizedAsset(req.body);

    // 验证数据合法
    const validationError = validAsset(normalAsset);
    if (validationError) {
      return res.status(400).json({
        code: 400,
        message: validationError,
      });
    }

    // addAssetData 返回 MySQL 的 ResultSetHeader，里面有 insertId
    const result = await addAssetData(
      req.db,
      normalAsset,
      req.auth.userId,
    );

    return res.status(201).json({
      code: 201,
      data: {
        id: result.insertId,
      },
      message: "添加成功",
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      code: 500,
      message: "服务器内部错误",
    });
  }
};

//编辑
const editAsset = async (req, res) => {
  try {
    const assetId = Number(req.params.id)
    // assetId必须为整
    if (!Number.isInteger(assetId) || assetId <= 0) {
      return res.status(400).json({
        code: 400,
        message: "id不合法"
      })
    }
    const normalAsset = normalizedAsset(req.body);
    const validAssetInfo = validAsset(normalAsset);
    if (validAssetInfo) {
      return res.status(400).json({
        code: 400,
        message: validAssetInfo,
      });
    }
    //得到当前用户的id
    const ownerId = isSuperRole(req.auth.role) ? null : req.auth.userId;
    const result = await editAssetData(req.db, assetId, normalAsset, ownerId);
    if (result.affectedRows === 0) {
      return res.status(404).json({
        code: 404,
        message: "资产不存在或无权编辑",
      });
    }
    return res.status(200).json({
      code: 200,
      message: "编辑成功",
    });
  } catch (err) {
    console.error("资产编辑失败", err);
    return res.status(500).json({
      code: 500,
      message: "服务器内部错误",
    });
  }
};
//删除
const deleteAsset = async (req, res) => {
  try {
    const assetId = Number(req.params.id);

    if (!Number.isInteger(assetId) || assetId <= 0) {
      return res.status(400).json({
        code: 400,
        message: "资产 ID 不合法",
      });
    }
    const ownerId = isSuperRole(req.auth.role) ? null : req.auth.userId;
    const result = await deleteAssetData(req.db, assetId, ownerId);
    if (result.affectedRows === 0) {
      return res.status(404).json({
        code: 404,
        message: "资产不存在或无权删除",
      });
    }

    return res.status(200).json({
      code: 200,
      message: "删除成功",
    });
  } catch (err) {
    console.error("删除资产失败:", err);
    return res.status(500).json({
      code: 500,
      message: "服务器内部错误",
    });
  }
};
// 导出控制器函数
module.exports = {
  getAssetInfo,
  addAsset,
  deleteAsset,
  editAsset,
  getAssetList
};
