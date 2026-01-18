// 导入模型函数
const {
  getAsset,
  getAllAsset,
  addAssetData,
  deleteAssetData,
  editAssetData,
} = require("../models/assetModel");
//得到当前用户资产信息
const getAssetInfo = async (req, res) => {
  try {
    const { id } = req.params;
    //req.db 是你的数据库连接池实例
    const asset = await getAsset(req.db, id);
    // 检查 asset 是否有数据（通常是检查数组长度）
    if (!asset || asset.length === 0) {
      return res.status(404).json({
        // 404 更适合“未找到”
        message: "未找到资产信息",
        code: 404,
      });
    }
    return res.json({
      code: 201,
      data: {
        asset: asset,
      },
      message: "获取资产信息成功",
    });
  } catch (err) {
    console.error("获取资产信息失败:", err);
    return res.status(500).json({
      code: 500,
      message: "服务器内部错误",
    });
  }
};
//添加资产
const addAsset = async (req, res) => {
  try {
    const data = req.body;
    const asset = await addAssetData(req.db, data);
    return res.status(200).json({
      code: 200,
      data: {},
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
//删除
const deleteAsset = async (req, res) => {
  try {
    const { id } = req.params;
    const hasAsset = await getAllAsset(req.db, id);
    if (!hasAsset || hasAsset.length === 0) {
      return res.status(404).json({
        message: "未找到资产信息",
        code: 404,
      });
    }
    const Dasset = await deleteAssetData(req.db, id);
    return res.status(200).json({
      code: 200,
      data: {},
      message: "删除成功",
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
    const { id } = req.params;

    const data = req.body;

    const hasAsset = await getAllAsset(req.db, id);
    if (!hasAsset || hasAsset.length === 0) {
      return res.status(404).json({
        message: "未找到资产信息",
        code: 404,
      });
    }
    const asset = await editAssetData(req.db, id, data);
    console.log(asset,'asset');
    if (!asset) {
      return res.status(401).json({
        code: 401,
        message: "编辑失败",
      });
    }
    return res.status(200).json({
      code: 200,
      data: {
        asset,
      },
      message: "编辑成功",
    });
  } catch (err) {
    console.error(err, "错误");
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
};
