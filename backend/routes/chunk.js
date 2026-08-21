const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const authMiddle = require("../middle/auth.js");
const { isAllow } = authMiddle;
const { PERMISSION } = require("../config/permissions.js");
const router = express.Router();
//path.join路径拼接
//temp存分片
const TEMP = path.join(__dirname, '../files/temp/chunks')
//合并后最终文件
const UPLOAD = path.join(__dirname, '../files/uploads');

//判断目录是否存在
[TEMP, UPLOAD].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
    }
});

//multer配置 保存在内存
const storage = multer.memoryStorage();
//multer实例
const upload = multer({ storage });

/**
 * POST /api/upload/chunk
 * 接收单个分片
 * 参数：
 *   - chunk: 文件分片 (binary)
 *   - hash: 文件唯一标识 (string)
 *   - index: 分片序号 (number)
 *   - totalChunks: 总分片数 (number)
 */
// upload.single('chunk'))接收单个文件上传
router.post("/chunk", authMiddle, isAllow(PERMISSION.FILE_UPLOAD), upload.single("chunk"), (req, res) => {
    const { hash, index, totalChunks } = req.body;
    if (!req.file) {
        return res.status(400).json({ error: '没有收到' })
    }
    //创建以hash为名的唯一当前目录
    const chunkDir = path.join(TEMP, hash)
    if (!fs.existsSync(chunkDir)) {
        fs.mkdirSync(chunkDir, { recurSive: true });
    };
    //存
    const chunkPath = path.join(chunkDir, `${index}`);
    //覆盖式写入，每次写入清空当前文件夹
    fs.writeFileSync(chunkPath, req.file.buffer);
    // console.log(`[分片上传] hash=${hash}, index=${index}/${totalChunks}, size=${req.file.size}`);

    res.status(200).json({
        success: true,
        index: parseInt(index),
        message: `分片${index}上传成功`
    })
})

/**
 * POST /api/upload/merge
 * 合并所有分片
 * 参数：
 *   - hash: 文件唯一标识
 *   - fileName: 原始文件名（用于生成最终文件名）
 *   - totalChunks: 总分片数
 */
router.post("/merge", authMiddle, isAllow(PERMISSION.FILE_UPLOAD), (req, res) => {
    const { hash, fileName, totalChunks } = req.body;
    const chunkDir = path.join(TEMP, hash);
    // 检查分片是否齐全
    if (!fs.existsSync(chunkDir)) {
        return res.status(400).json({ error: '分片目录不存在' })
    }
    const chunkFiles = fs.readdirSync(chunkDir).map(name => parseInt(name)).sort((a, b) => a - b);
    //分片完整与否
    if (chunkFiles.length !== parseInt(totalChunks)) {
        return res.status(400).json({
            error: '不完整',
            expected: totalChunks,
            actual: chunkFiles.length
        })
    }
    //合并
    const ext = path.extname(fileName);//提取文件扩展名，如.txt
    const finalName = `${hash}${ext}`;
    const finalPath = path.join(UPLOAD, finalName);
    //每次写入，流式加入（不清空）
    const writeStream = fs.createWriteStream(finalPath);
    for (const index of chunkFiles) {
        const chunkPath = path.join(chunkDir, String(index));
        const buffer = fs.readFileSync(chunkPath);
        writeStream.write(buffer)
    }
    writeStream.end();
    res.json({
        code: 200,
        success: true,
        fileName: finalName,
        path: `/uploads/${finalName}`,
        message: '上传成功'
    })
}
)

module.exports = router