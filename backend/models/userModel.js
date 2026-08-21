const { hashPwd } = require("../utils/pwd.js");
const getAlluserInfo = async (db) => {
  const [users] = await db.execute(
    `
      SELECT
        u.id,
        u.username,
        u.role_id,
        r.name AS role_name,
        u.status,
        u.created_at
      FROM users u
      JOIN roles r ON r.id = u.role_id
      ORDER BY u.created_at DESC, u.id DESC
    `,
  );
  return users;
};
//根据id查找用户
const getUserById = async (db, userId) => {
  const [users] = await db.execute(
    `
      SELECT
        u.id,
        u.username,
        u.role_id,
        r.name AS role_name,
        u.status,
        u.created_at
      FROM users u
      JOIN roles r ON r.id = u.role_id
      WHERE u.id = ?
    `,
    [userId],
  );
  return users[0];
};
//====
const getUserByName = async (db, username) => {
  const [users] = await db.execute(
    `
      SELECT
        id,
        username,
        role_id,
        status,
        created_at
      FROM users
      WHERE username = ?
    `,
    [username],
  );
  return users[0];
}
//===
const getRoleById = async (db, roleId) => {
  const [roles] = await db.execute(`SELECT id,name FROM roles WHERE id=?`, [roleId])
  return roles[0];
}
//=====
const getRoleByName = async (db, roleName) => {
  const [roles] = await db.execute(
    "SELECT id, name FROM roles WHERE name = ?",
    [roleName],
  );

  return roles[0];
};
//add
const addUserData = async (db, data) => {
  const { username, password, role_id, status } = data;
  const hPwd = await hashPwd(password);
  const [user] = await db.execute(
    `INSERT INTO users (username,password,role_id,status) 
VALUES (?, ?, ?, ?)`,
    [username, hPwd, role_id, status]
  );
  return user;
};

//edit 
const editUserData = async (db, id, data) => {
  const { username, password, role_id, status } = data;
  // ======
  if (password?.trim()) {
    const hPwd = await hashPwd(password);
    const [user] = await db.execute(
      `UPDATE users SET username=?, password=?, role_id=?, status=? WHERE id=?`,
      [username, hPwd, role_id, status, id]
    );
    return user;
  }
  const [result] = await db.execute(
    `
      UPDATE users
      SET
        username = ?,
        role_id = ?,
        status = ?
      WHERE id = ?
    `,
    [
      username,
      role_id,
      status,
      id,
    ],
  );
  return result;
};
//删除
const deleteUserData = async (db, id) => {
  const [user] = await db.execute(`DELETE FROM users WHERE id=?`, [id]);
  return user;
};
module.exports = {
  getAlluserInfo,
  getUserById,
  getUserByName,
  getRoleById,
  getRoleByName,
  deleteUserData,
  editUserData,
  addUserData,
};
