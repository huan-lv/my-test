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
  searchUserById
};
