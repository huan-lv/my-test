// 编写mysql的逻辑代码
//此处相当于写的是auth模块内容
//通过用户名登录时验证是否存在这个用户

const searchUserByName = async (db, username) => {
  const [users] = await db.execute(`SELECT * FROM users WHERE username=?`, [
    username,
  ]);
  // console.log(users[0]);
  return users[0];
};
//根据userId查询
const searchUserById = async (db, userId) => {
  const [user] = await db.execute(`SELECT * FROM users WHERE id=?`, [
    userId,
  ]);
  return user[0];
};

//查看用户权限
const getUserPermission = async (db, roleId) => {
  //此处得到该用户所有权限名
  const [permissions] = await db.execute(
    `SELECT p.name FROM permissions p JOIN role_permissions rp ON rp.permission_id=p.id WHERE rp.role_id=?`,
    [roleId]
  );
  return permissions.map((item) => item.name);
};
// -------
// 每次请求从数据库读取当前权限 每次请求都查数据库
const checkAllReq = async (db, userId) => {
  const [rows] = await db.execute(
    `
      SELECT
        u.id AS user_id,
        u.username,
        u.status,
        r.name AS role_name,
        GROUP_CONCAT(
          DISTINCT p.name
          ORDER BY p.name
          SEPARATOR ','
        ) AS permission_names
      FROM users u
      JOIN roles r ON r.id = u.role_id
      LEFT JOIN role_permissions rp ON rp.role_id = r.id
      LEFT JOIN permissions p ON p.id = rp.permission_id
      WHERE u.id = ?
      GROUP BY u.id, u.username, u.status, r.name
    `,
    [userId],
  );
  const row = rows[0];
  if (!row) return null;
  return {
    userId: row.user_id,
    username: row.username,
    status: row.status,
    role: row.role_name,
    permissions: row.permission_names ? row.permission_names.split(",") : []
  }
}

//注册用户
const regUser = async (db, data) => {
  const [user] = await db.execute(
    `INSERT INTO users (username,password,role_id,status) VALUES (?,?,?,?)`,
    [...data]
  );
  // console.log(user);
  return user;
};

module.exports = {
  searchUserByName,
  getUserPermission,
  regUser,
  searchUserById,
  checkAllReq
};
