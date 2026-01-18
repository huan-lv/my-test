const { hashPwd } = require("../utils/pwd.js");
const getAlluserInfo = async (db) => {
  const [Info] = await db.execute(`SELECT * FROM users`);
  return Info;
};
//根据id查找用户
const getUserById = async (db, userId) => {
  const [users] = await db.execute(
    `SELECT id, username, role_id, status, created_at FROM users WHERE id=? `,
    [userId]
  );
  return users[0];
};
const getUserByName=async (db,username)=>{
  const [users] = await db.execute(
    `SELECT id, username, role_id, status, created_at FROM users WHERE username=? `,
    [username]
  );
  return users[0];
}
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
  const hPwd = await hashPwd(password);
  const [user] = await db.execute(
    `UPDATE users SET username=?, password=?, role_id=?, status=? WHERE id=?`,
    [username, hPwd, role_id, status, id]
  );
  return user;
};
//删除
const deleteUserData = async (db, id) => {
  const [user] = await db.execute(`DELETE FROM users WHERE id=?`, [id]);
  return user[0];
};
module.exports = {
  getAlluserInfo,
  getUserById,
  getUserByName,
  deleteUserData,
  editUserData,
  addUserData,
};
