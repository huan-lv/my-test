const express = require("express");
const router = express.Router();
const { getUserPermission, searchUserById } = require('../models/authModel.js')
const { verifyRefreshToken, gernerateAccessToken, gernerateRefreshToken } = require('../utils/jwt.js')
router.get('/mm', async (req, res) => {
    const refreshToken = req.session?.refreshToken;
    // 判断是否有refreshToken
    if (!refreshToken) {
        return res.status(401).json({
            type: "refresh",
            code: 401,
            message: "会话过期，重新登录"
        })
    }
    // 校验token
    let decoded
    try {
        decoded = verifyRefreshToken(refreshToken);
    } catch (err) {
        return res.status(401).json({
            type: "refresh",
            code: 401,
            message: "登录会话已失效，请重新登录",
        });
    }
    //判断对应用户id是否一致
    const userId = decoded?.userId;
    if (!userId || Number(userId) !== Number(req.session.userId)) {
        return res.status(401).json({
            type: "refresh",
            code: 401,
            message: "登录会话校验失败，请重新登录",
        });
    }
    // 4. 数据库错误应返回 500；账号状态必须重新校验
    let user;
    let permissions;
    try {
        user = await searchUserById(req.db, userId);

        if (!user) {
            return res.status(401).json({
                type: "refresh",
                code: 401,
                message: "用户不存在，请重新登录",
            });
        }

        if (Number(user.status) !== 1) {
            return res.status(403).json({
                type: "refresh",
                code: 403,
                message: "账号已被禁用",
            });
        }

        permissions = await getUserPermission(
            req.db,
            user.role_id,
        );
    } catch (error) {
        console.error("刷新 Token 时查询用户失败:", error);
        return res.status(500).json({
            type: "refresh",
            code: 500,
            message: "认证服务异常，请稍后重试",
        });
    }
    // 5. 用户状态正常，签发新 Token，并轮换 Refresh Token
    const AccessToken = gernerateAccessToken({ userId });
    const RefreshToken = gernerateRefreshToken({ userId });

    req.session.userId = userId;
    req.session.refreshToken = RefreshToken;

    return res.status(200).json({
        type: "refresh",
        code: 200,
        message: "Token 刷新成功",
        data: {
            AccessToken,
            permissions,
            userInfo: {
                userId,
                username: user.username,
                role: user.role_id,
            },
        },
    });
})
//退出登录删除reToken
router.delete('/demm', async (req, res) => {
    try {
        // 场景1: 完全销毁整个 session（退出登录）
        req.session.destroy((err) => {
            if (err) {
                console.error("销毁 session 失败:", err);
                return res.status(500).json({
                    type: 'refresh',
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
                type: 'refresh',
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
