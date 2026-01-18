const getAllAsset = async (db, id) => {
  const [asset] = await db.execute(`SELECT * FROM assets WHERE id=?`, [id]);
  return asset;
};
//这里是根据当前用户查找其资产
const getAsset = async (db, userId) => {
  try {
    // db.execute() 返回 [rows, fields]，我们解构出 rows
    const [infos] = await db.execute(`SELECT * FROM assets WHERE owner_id=?`, [
      userId,
    ]);
    return infos;
  } catch (error) {
    console.error("Database query error in getAsset:", error);
    // 抛出错误，让控制器层的 try...catch 捕获
    throw error;
  }
};
//add
const addAssetData = async (db, data) => {
  const { name, category, status, description, value, userId } = data;
  const [asset] = await db.execute(
    `INSERT INTO assets (name, category, status, description, value,owner_id,created_by) 
VALUES (?, ?, ?, ?,?,?,?)`,
    [name, category, status, description, value, userId, userId]
  );

  return asset;
};
//delete
const deleteAssetData = async (db, id) => {
  const Dasset = await db.execute(`DELETE FROM assets WHERE id=?`, [id]);
  return Dasset;
};
//edit
const editAssetData = async (db, id, data) => {
  const { name, category, status, value, description, userId } = data;
  const asset = await db.execute(
    `UPDATE assets SET name=?, category=?, status=?, value=?, description=?, owner_id=?, created_by=? WHERE id=?`,
    [name, category, status, value, description, userId, userId, id]
  );
  // console.log(asset,'asset');
  return asset[0];
};
// 导出模型函数
module.exports = {
  getAsset,
  getAllAsset,
  addAssetData,
  deleteAssetData,
  editAssetData,
};
