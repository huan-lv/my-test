const express = require("express");
const router = express.Router();
router.get("/getLang", async (req, res) => {
  const { lang = "zh-CN" } = req.query;
  // 语言标识 ↔ 数据库字段 映射表
  const langMap = {
    "zh-CN": "zh_cn",
    'en': "en",
    'jp': "jp",
    'ko': "ko",
  };
  const langF = langMap[lang] || "zh_cn";
  //查询数据库
  const [rows] = await req.db.execute(
    `SELECT lang_key, ${langF} as value FROM sys_lang`,
  );
  // console.log(rows, "rows");
  const langValue = rows.reduce((item, value) => {
    item[value.lang_key] = value.value;
    return item;
  }, {});
  return res.status(201).json({
    code: 201,
    message: "获取语言成功",
    data: langValue,
  });
});

module.exports = router;
