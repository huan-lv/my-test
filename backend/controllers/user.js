const {
  getAlluserInfo,
  getUserById,
  deleteUserData,
  getRoleByName,
  getRoleById,
  addUserData,
  editUserData,
  getUserByName,
} = require("../models/userModel");
const { ROLE } = require("../config/permissions.js");
// ========
const normalUser = (body) => {
  return {
    username:
      typeof body.username === "string"
        ? body.username.trim()
        : "",
    password:
      typeof body.password === "string"
        ? body.password
        : "",
    role_id: Number(body.role_id),
    status: Number(body.status),
  };
};
const validUser = (payload, { passwordRequired }) => {
  if (!payload.username) {
    return "用户名不能为空";
  }
  if (!Number.isInteger(payload.role_id)) {
    return "角色不合法";
  }
  if (![1, 2, 3].includes(payload.status)) {
    return "账号状态不合法";
  }
  if (passwordRequired && !payload.password) {
    return "密码不能为空";
  }
  if (
    payload.password &&
    payload.password.length < 6
  ) {
    return "密码不能少于 6 位";
  }
  return null;
};
//
// =======
const getUserInfo = async (req, res) => {
  try {
    const Info = await getAlluserInfo(req.db);
    return res.status(200).json({
      code: 200,
      data: {
        Info,
      },
      message: "查询成功",
    });
  } catch (err) {
    console.error("查询错误", err);
    return res.status(500).json({
      code: 500,
      message: "服务器内部错误",
    });
  }
};
const deleteUser = async (req, res) => {
  try {
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        code: 400,
        message: "用户 ID 不合法",
      });
    }
    if (userId === req.auth.userId) {
      return res.status(409).json({
        code: 409,
        message: "不能删除当前登录账号",
      });
    }
    const targetUser = await getUserById(req.db, userId);
    if (!targetUser) {
      return res.status(404).json({
        code: 404,
        message: "用户不存在",
      });
    }
    if (!(req.auth.role === ROLE.SUPERADMIN||targetUser.role_name !== ROLE.SUPERADMIN)) {
      return res.status(403).json({
        code: 403,
        message: "无权删除超级管理员账号",
      });
    }
    const result = await deleteUserData(req.db, userId);
    if (result.affectedRows === 0) {
      return res.status(404).json({
        code: 404,
        message: "用户不存在",
      });
    }
    return res.status(200).json({
      code: 200,
      message: "删除成功",
    });
  } catch (error) {
    console.error("删除用户失败:", error);
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        code: 409,
        message: "该用户仍关联资产，不能直接删除",
      });
    }
    return res.status(500).json({
      code: 500,
      message: "服务器内部错误",
    });
  }
};
const addUser = async (req, res) => {
  try {
    const payload = normalUser(req.body);
    const validData = validUser(payload, { passwordRequired: true })
    if (validData) {
      return res.status(400).json({
        code: 400,
        message: validData,
      });
    }
    //判断当前角色
    const role = await getRoleById(req.db, payload.role_id);
    if (!role) {
      return res.status(400).json({
        code: 400,
        message: "角色不存在",
      });
    }
    // 根据当前角色判断是否有add权限权限
    // req.auth是当前登陆的用户信息 role是req.body中也就是要创建的角色
    if (!(req.auth.role === ROLE.SUPERADMIN || role.name !== ROLE.SUPERADMIN)) {
      return res.status(403).json({
        code: 403,
        message: "无权创建超级管理员账号",
      });
    }
    // 判断用户名是否存在
    const existingUser = await getUserByName(
      req.db,
      payload.username,
    );

    if (existingUser) {
      return res.status(409).json({
        code: 409,
        message: "用户名已存在",
      });
    }
    const result = await addUserData(req.db, payload);
    return res.status(201).json({
      code: 201,
      message: "添加成功",
      data: {
        id: result.insertId
      },
    });
  } catch (err) {
    console.log(err, "添加用户失败");
    return res.status(500).json({
      code: 500,
      message: "服务错误",
    });
  }
};
const editUser = async (req, res) => {
  try {
    //查看用户id合法是否
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        code: 400,
        message: "用户 ID 不合法",
      });
    }

    const payload = normalUser(req.body);
    const validationError = validUser(payload, { passwordRequired: false });
    if (validationError) {
      return res.status(400).json({
        code: 400,
        message: validationError,
      });
    }
    //判断用户是否存在
    const targetUser = await getUserById(req.db, userId);

    if (!targetUser) {
      return res.status(404).json({
        code: 404,
        message: "用户不存在",
      });
    }
    //判断用户编辑后的角色是否存在
    const nextRole = await getRoleById(req.db, payload.role_id,);
    if (!nextRole) {
      return res.status(400).json({
        code: 400,
        message: "角色不存在",
      });
    }
    const canManageTarget = (req.auth.role === ROLE.SUPERADMIN || targetUser.role_name !== ROLE.SUPERADMIN) && (req.auth.role === ROLE.SUPERADMIN || nextRole.name !== ROLE.SUPERADMIN);
    if (!canManageTarget) {
      return res.status(403).json({
        code: 403,
        message: "无权修改超级管理员账号",
      });
    }

    const result = await editUserData(
      req.db,
      userId,
      payload,
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        code: 404,
        message: "用户不存在",
      });
    }

    return res.status(200).json({
      code: 200,
      message: "编辑成功",
    });
  } catch (error) {
    console.error("编辑用户失败:", error);

    return res.status(500).json({
      code: 500,
      message: "服务器内部错误",
    });
  }
};
module.exports = { getUserInfo, deleteUser, addUser, editUser };
