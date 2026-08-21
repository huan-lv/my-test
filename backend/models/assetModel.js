const getAllAsset = async (db) => {
  const [assets] = await db.execute(
    `
      SELECT
        a.id,
        a.name,
        a.category,
        a.status,
        a.description,
        a.value,
        a.owner_id,
        a.created_by,
        a.created_at,

        owner_user.username AS owner_username,
        creator_user.username AS created_by_username

      FROM assets a

      LEFT JOIN users owner_user
        ON owner_user.id = a.owner_id

      LEFT JOIN users creator_user
        ON creator_user.id = a.created_by

      ORDER BY a.created_at DESC, a.id DESC
    `,
  );

  return assets;
};

//这里是根据当前用户查找其资产
const getAssetsByOwner = async (db, ownerId) => {
  const [assets] = await db.execute(
    `
      SELECT
        a.id,
        a.name,
        a.category,
        a.status,
        a.description,
        a.value,
        a.owner_id,
        a.created_by,
        a.created_at,

        owner_user.username AS owner_username,
        creator_user.username AS created_by_username

      FROM assets a

      LEFT JOIN users owner_user
        ON owner_user.id = a.owner_id

      LEFT JOIN users creator_user
        ON creator_user.id = a.created_by

      WHERE a.owner_id = ?

      ORDER BY a.created_at DESC, a.id DESC
    `,
    [ownerId],
  );

  return assets;
};
//List
const getAssetListData = async (
  db,
  { page, pageSize, keyword },
  userId,
) => {
  //偏移量 
  const offset = (page - 1) * pageSize;

  //这个是where 后的那些条件
  const conditions = [];
  //对应的参数
  const params = [];
  // userId === null：管理员，可以查询全部资产；
  // userId 是具体数字：普通用户，只能查询自己拥有的资产。
  if (userId !== null) {
    conditions.push("a.owner_id = ?");
    params.push(userId);
  }
  // 有关键字时才增加名称模糊搜索条件。
  if (keyword) {
    conditions.push("a.name LIKE ?");
    params.push(`%${keyword}%`);
  }
  // ========
  // 没有任何条件时不加 WHERE；
  //join数组转字符串 join(" AND ")这里代表在每个数组项之间插入AND后形成字符串
  const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  // 总数查询必须复用完全相同的 WHERE 条件，
  // 否则前端显示的 total 会和当前列表不一致。
  const [countRows] = await db.execute(` SELECT COUNT(*) AS total FROM assets a ${whereSql} `, params);
  // 查询当前页的资产数据
 const [list] = await db.query(
  ` SELECT a.*, owner_user.username AS owner_username
    FROM assets a
    LEFT JOIN users owner_user
      ON owner_user.id = a.owner_id
    ${whereSql}
    ORDER BY a.created_at DESC
    LIMIT ? OFFSET ?
  `,
  [...params, pageSize, offset]);
  return {
    list,
    total: countRows[0].total,
  };
};
//add
const addAssetData = async (db, data, userId) => {
  const { name, category, status, description, value } = data;
  const [asset] = await db.execute(
    `INSERT INTO assets (name, category, status, description, value,owner_id,created_by) 
VALUES (?, ?, ?, ?,?,?,?)`,
    [name, category, status, description, value, userId, userId]
  );

  return asset;
};
//delete
const deleteAssetData = async (db, id, ownerId = null) => {
  if (ownerId !== null) {
    const [result] = await db.execute(
      `DELETE FROM assets WHERE id = ? AND owner_id = ?`,
      [id, ownerId],
    );
    return result;
  }
  const [result] = await db.execute(
    `DELETE FROM assets WHERE id = ?`,
    [id],
  );
  return result;
};
//edit
// ownerId当前登录用户id
const editAssetData = async (db, id, data, ownerId = null) => {
  const { name, category, status, value, description } = data;
  if (ownerId !== null) {
    const [result] = await db.execute(` UPDATE assets SET name = ?, category = ?, status = ?, description = ?, value = ? WHERE id = ? AND owner_id = ? `, [name, category, status, description, value, id, ownerId]);
    return result;
  }
  const [result] = await db.execute(` UPDATE assets SET name = ?, category = ?, status = ?, description = ?, value = ? WHERE id = ? `, [name, category, status, description, value, id]);
  return result;
};
// 导出模型函数
module.exports = {
  getAllAsset,
  getAssetsByOwner,
  addAssetData,
  deleteAssetData,
  editAssetData,
  getAssetListData
};
