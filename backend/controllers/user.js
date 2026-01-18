const {
  getAlluserInfo,
  getUserById,
  deleteUserData,
  addUserData,
  editUserData,
  getUserByName,
} = require("../models/userModel");
const getUserInfo = async (req, res) => {
  try {
    const Info = await getAlluserInfo(req.db);
    // console.log(Info, "Info");

    if (!Info) {
      return res.status(401).json({
        code: 401,
        message: "没有用户",
      });
    }
    return res.status(200).json({
      code: 201,
      data: {
        Info,
      },
      message: "查询成功",
    });
  } catch (err) {
    console.error("错误", err);
    return res.status(401).json({
      code: 401,
      message: "网络错误",
    });
  }
};
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    //查
    const hasUser = await getUserById(req.db, id);
    if (!hasUser) {
      return res.status(404).json({
        code: 404,
        message: "用户不存在",
      });
    }
    const user = await deleteUserData(req.db, id);
    return res.status(200).json({
      code: 200,
      message: "删除成功",
      data: {
        user,
      },
    });
  } catch (err) {
    console.log(err, "错误");
    return res.status(500).json({
      code: 500,
      message: "服务错误",
    });
  }
};
const addUser = async (req, res) => {
  try {
    const data = req.body;
    // console.log(data,'data');
    const { username } = data;
    //判断用户名是否存在
    const getUser = await getUserByName(req.db, username);
    if (getUser) {
      return res.status(401).json({
        code: 401,
        message: "用户名已存在",
      });
    }
    const user = await addUserData(req.db, data);
    // console.log(user,'user');

    if (!user) {
      return res.status(401).json({
        code: 401,
        message: "添加失败",
      });
    }
    return res.status(200).json({
      code: 200,
      message: "添加成功",
      data: {
        user,
      },
    });
  } catch (err) {
    console.log(err, "错误");
    return res.status(500).json({
      code: 500,
      message: "服务错误",
    });
  }
};
const editUser = async (req, res) => {
  try {
    const data = req.body;
    // console.log(data,'data');
    
    const { username } = data;
    const { id } = req.params;

    const GetUser = await getUserById(req.db, id);
    if (!GetUser) {
      return res.status(404).json({
        code: 404,
        message: "用户不存在",
      });
    }
    const user = await editUserData(req.db, id, data);
    if (!user) {
      return res.status(401).json({
        code: 401,
        message: "编辑失败",
      });
    }

    return res.status(200).json({
      code: 200,
      message: "编辑成功",
      data: {
        user,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      code: 500,
      message: "服务错误",
    });
  }
};
module.exports = { getUserInfo, deleteUser, addUser, editUser };
