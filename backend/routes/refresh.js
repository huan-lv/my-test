const express = require("express");
const router = express.Router();
const { getUserPermission, searchUserById } = require('../models/authModel.js')
const { verifyRefreshToken, gernerateAccessToken, gernerateRefreshToken } = require('../utils/jwt.js')
router.get('/mm', async (req, res) => {
    try {
        const refreshToken = req.session.refreshToken
        // console.log(req.session, "refreshToken")
        if (!refreshToken) {
            return res.status(401).json({
                type: "refresh",
                code: 401,
                message: "refreshToken 过期，重新登录"
            })
        }
        const decoded = verifyRefreshToken(refreshToken);
        const userId = decoded.userId;
        // 验证 userId 是否与 session 中的一致
        if (userId !== req.session.userId) {
            return res.status(401).json({
                type: "refresh",
                code: 401,
                message: 'Invalid refresh token'

            });
        }
        // 生成新的 Access Token
        const newAccessToken = gernerateAccessToken({ userId })
        // 可选：同时刷新 Refresh Token（增强安全性）
        const newRefreshToken = gernerateRefreshToken({ userId })
        // 更新 Session 中的 Refresh Token
        req.session.refreshToken = newRefreshToken;
        //根据userId查询用户信息
        const user = await searchUserById(req.db, userId)
        //得到用户权限
        const permissions = await getUserPermission(req.db, user.role_id);
        //用户信息
        const userInfo = {
            userId,
            username: user.username,
            role: user.role_id,
        }
        res.json({
            code: 201,
            data: {
                type: "refresh",
                message: 'Token refreshed successfully',
                AccessToken: newAccessToken,
                permissions,
                userInfo
            }
        });

    } catch (err) {
        console.error("错误", err);
        return res.status(500).json({
            type: "refresh",

            code: 500,

            message: "refreshToken失效，重新登陆"
        })
    }
})
//退出登录删除reToken
router.delete('/demm', async (req, res) => {
    try {
        // 场景1: 完全销毁整个 session（退出登录）
        req.session.destroy((err) => {
            if (err) {
                console.error("销毁 session 失败:", err);
                return res.status(500).json({
                    type:'refresh',
                    code: 500,
                    message: "退出登录失败"
                });
            }
            
            // 清除 cookie（可选，前端也会自动清除）
            res.clearCookie('connect.sid', {
                path: '/',
                httpOnly: true,
                secure: process.env.NODE_ENV === "production"
            });
            
            return res.json({
                type:'refresh',
                code: 200,
                message: "退出登录成功"
            });
        });
        
    } catch (err) {
        console.error("退出登录错误:", err);
        return res.status(500).json({
            
            code: 500,
            message: "服务器错误"
        });
    }
});
module.exports = router
